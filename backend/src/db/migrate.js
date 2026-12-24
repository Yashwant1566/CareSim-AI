import 'dotenv/config'
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import pg from 'pg'

const { Pool } = pg
const schemaPath = fileURLToPath(new URL('../../schema.sql', import.meta.url))

if (!process.env.DATABASE_URL) {
  console.error('DATABASE_URL is required to run migrations.')
  process.exit(1)
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.PG_SSL === 'true' ? { rejectUnauthorized: false } : undefined,
})

try {
  await pool.query(await readFile(schemaPath, 'utf8'))
  console.log('Margaret database schema is up to date.')
} finally {
  await pool.end()
}
