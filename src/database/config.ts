import { Client, type QueryConfig } from 'pg'

type QueryResult<T> = {
  rows: T[]
}

export async function getNewClient() {
  const client = new Client({
    host: process.env.POSTGRES_HOST,
    port: Number(process.env.POSTGRES_PORT),
    user: process.env.POSTGRES_USER,
    database: process.env.POSTGRES_DB,
    password: process.env.POSTGRES_PASSWORD,
    ssl: process.env.NODE_ENV === 'production' || false,
  })

  await client.connect()
  return client
}

export async function query<T>(queryObject: string | QueryConfig) {
  let client: Client | null = null

  try {
    client = await getNewClient()
    const result = await client.query(queryObject)
    return (await result) as QueryResult<T>
  } catch {
    const serviceErrorObject = new Error('Database or query connection error.')
    throw serviceErrorObject
  } finally {
    await client?.end()
  }
}

export function getDatabaseUrl(): string {
  const host = process.env.POSTGRES_HOST || 'localhost'
  const port = process.env.POSTGRES_PORT || '5432'
  const user = process.env.POSTGRES_USER || 'local_user'
  const password = process.env.POSTGRES_PASSWORD || 'local_password'
  const database = process.env.POSTGRES_DB || 'local_db'

  return `postgres://${user}:${password}@${host}:${port}/${database}`
}

export const dbConfig = {
  host: process.env.POSTGRES_HOST || 'localhost',
  port: Number(process.env.POSTGRES_PORT) || 5432,
  user: process.env.POSTGRES_USER || 'local_user',
  password: process.env.POSTGRES_PASSWORD || 'local_password',
  database: process.env.POSTGRES_DB || 'local_db',
  ssl: process.env.NODE_ENV === 'production' || false,
}
