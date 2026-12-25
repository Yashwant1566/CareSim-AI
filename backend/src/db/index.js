import pg from 'pg'
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

const { Pool } = pg
export const databaseEnabled = Boolean(process.env.DATABASE_URL)

export const pool = databaseEnabled
  ? new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.PG_SSL === 'true' ? { rejectUnauthorized: false } : undefined,
      max: 10,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 15_000,
    })
  : null

export async function initializeDatabase() {
  if (!pool) return false
  const schemaUrl = new URL('../../schema.sql', import.meta.url)
  await pool.query(await readFile(fileURLToPath(schemaUrl), 'utf8'))
  return true
}

export async function query(text, values) {
  if (!pool) throw new Error('PostgreSQL is not configured')
  return pool.query(text, values)
}
