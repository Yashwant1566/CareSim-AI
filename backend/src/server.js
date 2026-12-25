import "dotenv/config";
import { installAuth } from "./auth.js";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import { databaseEnabled, initializeDatabase, pool } from "./db/index.js";
import { getScenario, scenarios } from "./data/scenarios.js";
import {
  saveExchange,
  saveGuided,
  createSession,
  getSession,
  listSessions,
  finishSession,
} from "./repositories/sessionRepository.js";
import { GeminiError, reviewConversation, respondAsMargaret } from "./services/margaret.js";
import { detectDistress } from "./services/safety.js";

const app = express();
const port = Number(process.env.PORT || 3001);

app.disable("x-powered-by");
app.use(helmet());
const allowedOrigins = [
  ...[5173, 5174, 5175].flatMap(port => [`http://localhost:${port}`, `http://127.0.0.1:${port}`]),
  ...(process.env.CLIENT_ORIGIN || "").split(",").map(value => value.trim()).filter(Boolean),
];
app.use(cors({ origin: allowedOrigins, credentials: true }));
app.use(express.json({ limit: "128kb" }));

app.get("/api/health", async (_req, res) => {
  let database = "memory";
  if (databaseEnabled) {
    try {
      await pool.query("SELECT 1");
      database = "postgresql";
    } catch {
      database = "unavailable";
    }
  }
  res.json({
    status: database === "unavailable" ? "degraded" : "ok",
    database,
    ai: process.env.GEMINI_API_KEY ? "gemini" : "unconfigured",
    model: process.env.GEMINI_MODEL || "gemini-3.1-flash-lite",
  });
});

app.get("/api/scenarios", (_req, res) => res.json({ scenarios }));

installAuth(app, allowedOrigins);

function fieldNotes(req) {
  return typeof req.body?.notes === "string" ? req.body.notes : "";
}

app.post("/api/guided", async (req,res,next) => {
  try {
    const {clientId, responses, skills} = req.body || {};
    const keys = ["questions","reflection","empathy","listening"];
    if (!["asha","theo"].includes(clientId) || !Array.isArray(responses) ||
        !responses.length || responses.length > 5 ||
        !responses.every(r => typeof r?.studentText === "string" && r.studentText.trim() && r.studentText.length <= 2000) ||
        !keys.every(k => Number.isInteger(skills?.[k]) && skills[k]>=0 && skills[k]<=100)) {
      return res.status(400).json({error:"Invalid guided exercise."});
    }
    const id = await saveGuided(req.user.id, clientId, fieldNotes(req), {
      responses: responses.map(r=>r.studentText), skills: Object.fromEntries(keys.map(k=>[k,skills[k]])),
    });
    res.status(201).json({id});
  } catch(error) { next(error); }
});

app.get("/api/history", async (req, res, next) => {
  try {
    res.json({ sessions: await listSessions(req.user.id) });
  } catch (error) {
    next(error);
  }
});

app.post("/api/sessions", async (req, res, next) => {
  try {
    const scenarioId =
      typeof req.body?.scenarioId === "string"
        ? req.body.scenarioId
        : scenarios[0].id;
    let scenario = getScenario(scenarioId);
    let prefix;
    const { replaySessionId, beforeTurn } = req.body || {};
    if (replaySessionId) {
      const source = await getSession(req.user.id, replaySessionId);
      if (source?.guided || source?.status !== "completed" || !Number.isInteger(beforeTurn) ||
          beforeTurn < 0 || 2 * beforeTurn + 1 >= source.turns.length) {
        return res.status(400).json({ error: "That moment is unavailable for replay." });
      }
      prefix = source.turns.slice(0, 2 * beforeTurn + 1);
      scenario = getScenario(source.scenarioId);
    }
    const session = await createSession(req.user.id, scenario, prefix);
    res.status(201).json({ session });
  } catch (error) {
    next(error);
  }
});

app.get("/api/sessions/:id", async (req, res, next) => {
  try {
    const session = await getSession(req.user.id, req.params.id);
    if (!session) return res.status(404).json({ error: "Session not found." });
    res.json({ session });
  } catch (error) {
    next(error);
  }
});

// This prototype runs a single API process. Serialize turn and review writes per session.
const busySessions = new Set();
function exclusive(handler) {
  return async (req, res, next) => {
    const id = req.params.id;
    if (busySessions.has(id)) return res.status(409).json({ error: "Please wait for the previous request to finish." });
    busySessions.add(id);
    try {
      await handler(req, res, next);
    } finally {
      busySessions.delete(id);
    }
  };
}

function exchangeResponse(session) {
  const last = session.turns.at(-1);
  const studentTurn = session.turns.at(-2);
  if (session.safetyStopped) return { session, studentTurn, stopped: true, trainerMessage: last.content };
  return { session, studentTurn, margaretTurn: last, mood: last.coaching.mood, aiEnabled: true };
}

app.post("/api/sessions/:id/turns", exclusive(async (req, res, next) => {
  try {
    const message =
      typeof req.body?.message === "string" ? req.body.message.trim() : "";
    if (!message || message.length > 2000) {
      return res.status(400).json({
        error: "Please send a message between 1 and 2,000 characters.",
      });
    }
    const session = await getSession(req.user.id, req.params.id);
    if (!session) return res.status(404).json({ error: "Session not found." });
    if (session.status !== "active")
      return res
        .status(409)
        .json({ error: "This session has already ended.", session });

    const expected = req.body.turnIndex;
    const count = (session.turns.length - 1) / 2;
    if (expected !== undefined && expected !== count) {
      // A lost HTTP response can be retried without asking Gemini twice.
      if (expected === count - 1 && session.turns.at(-2)?.content === message && session.turns.at(-1)?.coaching) {
        return res.json(exchangeResponse(session));
      }
      return res.status(409).json({ error: "The conversation changed. Please reopen the session." });
    }

    const result = detectDistress(message)
      ? { stopped: true }
      : await respondAsMargaret({ message, turns: session.turns });
    const updated = await saveExchange(session, message, result);
    res.json(exchangeResponse(updated));
  } catch (error) {
    next(error);
  }
}));

app.post("/api/sessions/:id/end", exclusive(async (req, res, next) => {
  try {
    const session = await getSession(req.user.id, req.params.id);
    if (!session) return res.status(404).json({ error: "Session not found." });
    if (session.status === "distress_stopped") {
      return res.status(409).json({
        error: "A trainer should check in before this session can be reviewed.",
        session,
      });
    }
    if (session.status === "completed" && session.feedback)
      return res.json({ session, feedback: session.feedback });

    if (session.turns.length < 3) return res.status(400).json({ error: "Send a message before reviewing." });
    const feedback = await reviewConversation(session.turns);
    const completed = await finishSession(session, feedback, fieldNotes(req));
    res.json({ session: completed, feedback });
  } catch (error) {
    next(error);
  }
}));

app.use((_req, res) => res.status(404).json({ error: "Not found." }));
app.use((error, _req, res, _next) => {
  if (error.status === 413) return res.status(413).json({error:"Please shorten your notes and try again."});
  if (error instanceof GeminiError) return res.status(error.status).json({ error: error.message });
  console.error("Request failed", error.code || error.name);
  res.status(500).json({ error: "Something went wrong. Please try again." });
});

if (databaseEnabled) {
  try {
    await initializeDatabase();
    console.log("PostgreSQL schema ready.");
  } catch (error) {
    console.error("PostgreSQL schema initialization failed:", error.message);
  }
}

const server = app.listen(port, () => {
  console.log(`Margaret API listening on http://localhost:${port}`);
  console.log(
    `Storage: ${databaseEnabled ? "PostgreSQL" : "in-memory development mode"} · AI: ${process.env.GEMINI_API_KEY ? "Gemini" : "unconfigured"}`,
  );
});
server.on("error", error => {
  console.error(error.code === "EADDRINUSE" ? `Port ${port} is already in use. Use the existing API or configure another PORT.` : error.code);
  process.exitCode = 1;
  pool?.end();
});
