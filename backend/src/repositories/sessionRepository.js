import { randomUUID } from "node:crypto";
import { databaseEnabled, query } from "../db/index.js";

const memory = new Map();
const copy = (value) => structuredClone(value);

export async function createSession(scenario) {
  const id = randomUUID();
  const now = new Date().toISOString();
  const session = {
    id,
    scenarioId: scenario.id,
    scenarioTitle: scenario.title,
    status: "active",
    trustScore: 48,
    startedAt: now,
    endedAt: null,
    safetyStopped: false,
    turns: [{ role: "margaret", content: scenario.opening, createdAt: now }],
    feedback: null,
  };
  if (databaseEnabled) {
    await query(
      "INSERT INTO sessions (id, scenario_id, scenario_title, status, trust_score) VALUES ($1, $2, $3, $4, $5)",
      [id, scenario.id, scenario.title, session.status, session.trustScore],
    );
    await query(
      "INSERT INTO turns (session_id, role, content) VALUES ($1, $2, $3)",
      [id, "margaret", scenario.opening],
    );
  }
  memory.set(id, session);
  return copy(session);
}

function mapSession(row, turns = [], feedback = null) {
  return {
    id: row.id,
    scenarioId: row.scenario_id,
    scenarioTitle: row.scenario_title,
    status: row.status,
    trustScore: row.trust_score,
    startedAt: row.started_at,
    endedAt: row.ended_at,
    safetyStopped: row.safety_stopped,
    turns: turns.map((turn) => ({
      role: turn.role,
      content: turn.content,
      createdAt: turn.created_at,
    })),
    feedback,
  };
}

function mapFeedback(row) {
  if (!row) return null;
  return {
    overallScore: row.overall_score,
    communicationScore: row.communication_score,
    consentScore: row.consent_score,
    dignityScore: row.dignity_score,
    summary: row.summary,
    strengths: row.strengths,
    suggestions: row.suggestions,
  };
}

export async function getSession(id) {
  if (!databaseEnabled) return copy(memory.get(id) ?? null);
  const result = await query("SELECT * FROM sessions WHERE id = $1", [id]);
  if (!result.rows[0]) return null;
  const [turnResult, feedbackResult] = await Promise.all([
    query(
      "SELECT role, content, created_at FROM turns WHERE session_id = $1 ORDER BY created_at, id",
      [id],
    ),
    query("SELECT * FROM feedback WHERE session_id = $1", [id]),
  ]);
  return mapSession(
    result.rows[0],
    turnResult.rows,
    mapFeedback(feedbackResult.rows[0]),
  );
}

export async function appendTurn(id, role, content) {
  const createdAt = new Date().toISOString();
  if (databaseEnabled) {
    await query(
      "INSERT INTO turns (session_id, role, content) VALUES ($1, $2, $3)",
      [id, role, content],
    );
  }
  const session = memory.get(id);
  if (session) session.turns.push({ role, content, createdAt });
  return { role, content, createdAt };
}

export async function updateSession(id, values) {
  const current = await getSession(id);
  if (!current) return null;
  const updated = { ...current, ...values };
  if (databaseEnabled) {
    await query(
      "UPDATE sessions SET status = $2, trust_score = $3, ended_at = $4, safety_stopped = $5 WHERE id = $1",
      [
        id,
        updated.status,
        updated.trustScore,
        updated.endedAt,
        updated.safetyStopped,
      ],
    );
  }
  memory.set(id, updated);
  return copy(updated);
}

export async function saveFeedback(id, feedback) {
  if (databaseEnabled) {
    await query(
      `INSERT INTO feedback (session_id, overall_score, communication_score, consent_score, dignity_score, summary, strengths, suggestions)
       VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb, $8::jsonb)
       ON CONFLICT (session_id) DO UPDATE SET overall_score = EXCLUDED.overall_score,
       communication_score = EXCLUDED.communication_score, consent_score = EXCLUDED.consent_score,
       dignity_score = EXCLUDED.dignity_score, summary = EXCLUDED.summary,
       strengths = EXCLUDED.strengths, suggestions = EXCLUDED.suggestions`,
      [
        id,
        feedback.overallScore,
        feedback.communicationScore,
        feedback.consentScore,
        feedback.dignityScore,
        feedback.summary,
        JSON.stringify(feedback.strengths),
        JSON.stringify(feedback.suggestions),
      ],
    );
  }
  const session = memory.get(id);
  if (session) session.feedback = feedback;
}

export async function listSessions(limit = 12) {
  if (!databaseEnabled) {
    return [...memory.values()]
      .sort((a, b) => b.startedAt.localeCompare(a.startedAt))
      .slice(0, limit)
      .map(({ turns, ...session }) =>
        copy({
          ...session,
          turnCount: turns.filter((turn) => turn.role === "student").length,
        }),
      );
  }
  const result = await query(
    `SELECT s.id, s.scenario_id, s.scenario_title, s.status, s.trust_score, s.started_at, s.ended_at, s.safety_stopped,
      (SELECT COUNT(*)::int FROM turns t WHERE t.session_id = s.id AND t.role = 'student') AS turn_count
     FROM sessions s ORDER BY s.started_at DESC LIMIT $1`,
    [limit],
  );
  return result.rows.map((row) => ({
    id: row.id,
    scenarioId: row.scenario_id,
    scenarioTitle: row.scenario_title,
    status: row.status,
    trustScore: row.trust_score,
    startedAt: row.started_at,
    endedAt: row.ended_at,
    safetyStopped: row.safety_stopped,
    turnCount: row.turn_count,
  }));
}
