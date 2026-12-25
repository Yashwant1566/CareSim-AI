import { randomUUID } from "node:crypto";
import { pool, query } from "../db/index.js";


async function transaction(write) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await write(client);
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

async function insertTurns(client, id, turns) {
  await client.query(
    `INSERT INTO turns (session_id, role, content, coaching)
     SELECT $1, item->>'role', item->>'content', item->'coaching'
     FROM jsonb_array_elements($2::jsonb) WITH ORDINALITY AS t(item, pos) ORDER BY pos`,
    [id, JSON.stringify(turns)],
  );
}

export async function createSession(accountId, scenario, prefix) {
  const id = randomUUID();
  const now = new Date().toISOString();
  const session = {
    id,
    scenarioId: scenario.id,
    scenarioTitle: scenario.title,
    status: "active",
    trustScore: (prefix || []).reduce((score, turn) =>
      Math.max(0, Math.min(100, score + (turn.coaching?.trustDelta || 0))), 48),
    startedAt: now,
    endedAt: null,
    safetyStopped: false,
    turns: prefix || [{ role: "margaret", content: scenario.opening, createdAt: now }],
    feedback: null,
  };
  {
    await transaction(async client => {
      await client.query(
        "INSERT INTO sessions (id, scenario_id, scenario_title, status, trust_score, account_id) VALUES ($1, $2, $3, $4, $5, $6)",
        [id, scenario.id, scenario.title, session.status, session.trustScore, accountId],
      );
      await insertTurns(client, id, session.turns);
    });
  }
  return session;
}

function mapSession(row, turns = [], feedback = null) {
  return {
    id: row.id,
    notes: row.notes,
    guided: row.guided,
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
      coaching: turn.coaching,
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
    skills: row.skills,
  };
}

export async function getSession(accountId, id) {
  if (typeof id !== 'string' || !/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(id)) return null;
  const result = await query("SELECT * FROM sessions WHERE id = $1 AND account_id = $2", [id,accountId]);
  if (!result.rows[0]) return null;
  const [turnResult, feedbackResult] = await Promise.all([
    query(
      "SELECT role, content, coaching, created_at FROM turns WHERE session_id = $1 ORDER BY created_at, id",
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

export async function saveExchange(session, message, result) {
  const createdAt = new Date().toISOString();
  const student = { role: "student", content: message, createdAt };
  const reply = result.stopped
    ? { role: "system", content: "Simulation stopped. Please speak with your trainer now.", createdAt }
    : { role: "margaret", content: result.reply, createdAt, coaching: {
        strategy: result.strategy, mood: result.mood, explanation: result.explanation, trustDelta: result.trustDelta,
      } };
  const updated = {
    ...session, turns: [...session.turns, student, reply],
    trustScore: Math.max(0, Math.min(100, session.trustScore + (result.trustDelta || 0))),
    ...(result.stopped && { status: "distress_stopped", safetyStopped: true, endedAt: createdAt }),
  };
  {
    await transaction(async client => {
      await insertTurns(client, session.id, [student, reply]);
      await client.query(
        "UPDATE sessions SET status = $2, trust_score = $3, ended_at = $4, safety_stopped = $5 WHERE id = $1",
        [session.id, updated.status, updated.trustScore, updated.endedAt, updated.safetyStopped],
      );
    });
  }
  return updated;
}

export async function finishSession(session, feedback, notes) {
  const endedAt = new Date().toISOString();
  const completed = { ...session, feedback, notes, endedAt, status: "completed" };
  {
    await transaction(async client => {
      await client.query(
        `INSERT INTO feedback (session_id, overall_score, communication_score, consent_score, dignity_score, summary, strengths, suggestions, skills)
         VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb, $8::jsonb, $9::jsonb)`,
        [session.id, feedback.overallScore, feedback.communicationScore, feedback.consentScore, feedback.dignityScore,
          feedback.summary, JSON.stringify(feedback.strengths), JSON.stringify(feedback.suggestions), JSON.stringify(feedback.skills)],
      );
      await client.query("UPDATE sessions SET status = 'completed', ended_at = $2, notes = $3 WHERE id = $1", [session.id, endedAt, notes]);
    });
  }
  return completed;
}

export async function saveGuided(accountId, clientId, notes, guided) {
  const id = randomUUID();
  await query(
    `INSERT INTO sessions (id,account_id,scenario_id,scenario_title,status,ended_at,notes,guided)
     VALUES ($1,$2,$3,$4,'completed',now(),$5,$6)`,
    [id,accountId,clientId,clientId === 'asha' ? 'Asha Patel' : 'Theo Kim',notes,guided],
  );
  return id;
}

export async function listSessions(accountId) {
  const result = await query(
    `SELECT s.id, s.scenario_id AS "scenarioId", s.started_at AS "startedAt",
      s.ended_at AS "endedAt", s.status, f.overall_score AS "overallScore",
      COALESCE(f.skills,s.guided->'skills') AS skills,
      COALESCE(jsonb_array_length(s.guided->'responses'),
        (SELECT COUNT(*)::int FROM turns t WHERE t.session_id=s.id AND t.role='student')) AS "turnCount"
     FROM sessions s LEFT JOIN feedback f ON f.session_id=s.id
     WHERE s.account_id=$1 AND s.status='completed' ORDER BY s.ended_at DESC`,
    [accountId],
  );
  return result.rows;
}
