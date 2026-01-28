import { Client } from 'pg'

/**
 * Cleans all tables in the test database
 */
export async function cleanDatabase(): Promise<void> {
  const client = new Client({
    host: process.env.POSTGRES_HOST || 'localhost',
    port: Number(process.env.POSTGRES_PORT) || 5433,
    user: process.env.POSTGRES_USER || 'test_user',
    password: process.env.POSTGRES_PASSWORD || 'test_password',
    database: process.env.POSTGRES_DB || 'test_db',
  })

  try {
    await client.connect()

    // Get all tables (except system tables)
    const result = await client.query(`
      SELECT tablename 
      FROM pg_tables 
      WHERE schemaname = 'public' 
      AND tablename != 'pgmigrations'
    `)

    // Truncate all tables
    for (const row of result.rows) {
      await client.query(`TRUNCATE TABLE "${row.tablename}" RESTART IDENTITY CASCADE`)
    }
  } finally {
    await client.end()
  }
}
