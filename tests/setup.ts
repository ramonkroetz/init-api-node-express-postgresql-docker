import { Client } from 'pg'
import { cleanDatabase } from '@/tests/database'

const BASE_URL = process.env.APP_DOMAIN || 'http://localhost:5002'

/**
 * Database helper for direct queries in tests
 */
export const db = {
  async query<T extends Record<string, unknown> = Record<string, unknown>>(
    text: string,
    values?: unknown[],
  ): Promise<T[]> {
    const client = new Client({
      host: process.env.POSTGRES_HOST || 'localhost',
      port: Number(process.env.POSTGRES_PORT) || 5433,
      user: process.env.POSTGRES_USER || 'test_user',
      password: process.env.POSTGRES_PASSWORD || 'test_password',
      database: process.env.POSTGRES_DB || 'test_db',
    })

    try {
      await client.connect()
      const result = await client.query<T>(text, values)
      return result.rows
    } finally {
      await client.end()
    }
  },
}

/**
 * Waits for the server to be ready
 */
export async function waitServerReady(): Promise<void> {
  let retries = 10
  while (retries > 0) {
    try {
      const response = await fetch(`${BASE_URL}/health`)
      if (response.ok) break
    } catch {
      retries--
      if (retries === 0) throw new Error('Server did not start in time')
      await new Promise((resolve) => setTimeout(resolve, 500))
    }
  }
}

/**
 * Clean database before tests
 */
export async function cleanBeforeTest(): Promise<void> {
  await cleanDatabase()
}

/**
 * Clean database after tests
 */
export async function cleanAfterTest(): Promise<void> {
  await cleanDatabase()
}

export { BASE_URL }
