import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import { databaseEnabled, initializeDatabase, pool } from "./db/index.js";
import { getScenario, scenarios } from "./data/scenarios.js";
import {
  appendTurn,
  createSession,
  getSession,
  listSessions,
  saveFeedback,
  updateSession,
} from "./repositories/sessionRepository.js";
import { enrichFeedback, respondAsMargaret } from "./services/margaret.js";
import { buildFeedback } from "./services/scoring.js";
import { detectDistress } from "./services/safety.js";

const app = express();
const port = Number(process.env.PORT || 3001);

app.disable("x-powered-by");
app.use(helmet());
const allowedOrigins = ["http://localhost:5175", "http://127.0.0.1:5175"];
app.use(cors({ origin: allowedOrigins }));
app.use(express.json({ limit: "16kb" }));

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
    ai: process.env.GEMINI_API_KEY ? "gemini" : "local-fallback",
  });
});

app.get("/api/scenarios", (_req, res) => res.json({ scenarios }));

app.get("/api/history", async (_req, res, next) => {
  try {
    res.json({ sessions: await listSessions() });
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
    const session = await createSession(getScenario(scenarioId));
    res.status(201).json({ session });
  } catch (error) {
    next(error);
  }
});

app.get("/api/sessions/:id", async (req, res, next) => {
  try {
    const session = await getSession(req.params.id);
    if (!session) return res.status(404).json({ error: "Session not found." });
    res.json({ session });
  } catch (error) {
    next(error);
  }
});

app.post("/api/sessions/:id/turns", async (req, res, next) => {
  try {
    const message =
      typeof req.body?.message === "string" ? req.body.message.trim() : "";
    if (!message || message.length > 2000) {
      return res.status(400).json({
        error: "Please send a message between 1 and 2,000 characters.",
      });
    }
    const session = await getSession(req.params.id);
    if (!session) return res.status(404).json({ error: "Session not found." });
    if (session.status !== "active")
      return res
        .status(409)
        .json({ error: "This session has already ended.", session });

    const studentTurn = await appendTurn(session.id, "student", message);
    if (detectDistress(message)) {
      const trainerMessage =
        "The simulation has stopped. Please go to your trainer now and let them know you need support. If you may be in immediate danger, contact local emergency support.";
      await appendTurn(session.id, "system", trainerMessage);
      const stopped = await updateSession(session.id, {
        status: "distress_stopped",
        safetyStopped: true,
        endedAt: new Date().toISOString(),
      });
      return res.json({
        session: stopped,
        studentTurn,
        stopped: true,
        trainerMessage,
      });
    }

    const result = await respondAsMargaret({
      message,
      turns: session.turns,
      scenario: getScenario(session.scenarioId),
    });
    const margaretTurn = await appendTurn(session.id, "margaret", result.reply);
    const updated = await updateSession(session.id, {
      trustScore: Math.max(
        0,
        Math.min(100, session.trustScore + result.trustDelta),
      ),
    });
    res.json({
      session: updated,
      studentTurn,
      margaretTurn,
      mood: result.mood,
      aiEnabled: result.aiEnabled,
    });
  } catch (error) {
    next(error);
  }
});

app.post("/api/sessions/:id/end", async (req, res, next) => {
  try {
    const session = await getSession(req.params.id);
    if (!session) return res.status(404).json({ error: "Session not found." });
    if (session.status === "distress_stopped") {
      return res.status(409).json({
        error: "A trainer should check in before this session can be reviewed.",
        session,
      });
    }
    if (session.status === "completed" && session.feedback)
      return res.json({ session, feedback: session.feedback });

    const deterministic = buildFeedback(session.turns);
    const feedback = await enrichFeedback(deterministic, session.turns);
    await saveFeedback(session.id, feedback);
    const completed = await updateSession(session.id, {
      status: "completed",
      endedAt: new Date().toISOString(),
    });
    completed.feedback = feedback;
    res.json({ session: completed, feedback });
  } catch (error) {
    next(error);
  }
});

app.use((_req, res) => res.status(404).json({ error: "Not found." }));
app.use((error, _req, res, _next) => {
  console.error(error);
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

app.listen(port, () => {
  console.log(`Margaret API listening on http://localhost:${port}`);
  console.log(
    `Storage: ${databaseEnabled ? "PostgreSQL" : "in-memory development mode"} · AI: ${process.env.GEMINI_API_KEY ? "Gemini" : "local fallback"}`,
  );
});
