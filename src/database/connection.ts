import { Pool, type PoolClient, type QueryResult } from 'pg'
import { dbConfig } from './config'

let pool: Pool | null = null
let isConnected = false

/**
 * Gets or creates the connection pool
 */
function getPool(): Pool {
  if (!pool) {
    pool = new Pool(dbConfig)

    // Event listeners for better observability
    pool.on('error', (err: Error) => {
      console.error('Unexpected pool error:', err)
    })

    pool.on('connect', () => {
      console.log('Connection added to pool')
    })
  }

  return pool
}

/**
 * Tests the database connection
 */
export async function connect(): Promise<void> {
  try {
    const currentPool = getPool()
    const client = await currentPool.connect()
    await client.query('SELECT NOW()')
    client.release()
    isConnected = true
    console.log('✅ Database connection established')
  } catch (error) {
    console.error('❌ Error connecting to database:', error)
    throw error
  }
}

/**
 * Executes a simple query
 */
export async function query<T extends Record<string, unknown> = Record<string, unknown>>(
  text: string,
  values?: unknown[],
): Promise<QueryResult<T>> {
  if (!isConnected) {
    throw new Error('Database is not connected')
  }

  try {
    const currentPool = getPool()
    return await currentPool.query<T>(text, values)
  } catch (error) {
    console.error('Error executing query:', text, error)
    throw error
  }
}

/**
 * Executes multiple queries in a transaction
 */
export async function transaction<T extends Record<string, unknown> = Record<string, unknown>>(
  callback: (client: PoolClient) => Promise<T>,
): Promise<T> {
  const currentPool = getPool()
  const client = await currentPool.connect()

  try {
    await client.query('BEGIN')
    const result = await callback(client)
    await client.query('COMMIT')
    return result
  } catch (error) {
    await client.query('ROLLBACK')
    console.error('Transaction error:', error)
    throw error
  } finally {
    client.release()
  }
}

/**
 * Closes the connection pool
 */
export async function disconnect(): Promise<void> {
  try {
    if (pool) {
      await pool.end()
      pool = null
      isConnected = false
      console.log('✅ Database connection closed')
    }
  } catch (error) {
    console.error('Error disconnecting:', error)
    throw error
  }
}

/**
 * Returns pool status information
 */
export function getPoolStats() {
  const currentPool = getPool()
  return {
    totalCount: currentPool.totalCount,
    idleCount: currentPool.idleCount,
    waitingCount: currentPool.waitingCount,
    isConnected,
  }
}
