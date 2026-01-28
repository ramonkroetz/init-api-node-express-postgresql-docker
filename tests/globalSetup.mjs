import { execSync, spawn } from 'node:child_process'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { Client } from 'pg'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

let serverProcess

export default async function globalSetup() {
  console.log('🚀 Starting global test setup...')

  try {
    // Start test database
    console.log('📦 Starting test database container...')
    execSync('docker compose -f docker-compose.test.yml up -d', {
      cwd: path.join(__dirname, '..'),
      stdio: 'inherit',
    })

    // Wait for database to be ready
    console.log('⏳ Waiting for database to be ready...')
    await waitForDatabase()

    // Run migrations
    console.log('🔄 Running migrations...')
    execSync('env-cmd -f .env.test tsx src/database/migrate.ts -m src/database/migrations up', {
      cwd: path.join(__dirname, '..'),
      stdio: 'pipe',
    })

    // Start server
    console.log('🚀 Starting server...')
    await startServer()

    console.log('✅ Global setup completed!')
  } catch (error) {
    console.error('❌ Error in global setup:', error)
    // Clean up server process if setup fails
    if (serverProcess) {
      serverProcess.kill()
    }
    throw error
  }
}

async function startServer() {
  return new Promise((resolve, reject) => {
    serverProcess = spawn('env-cmd', ['-f', '.env.test', 'tsx', 'src/server.ts'], {
      cwd: path.join(__dirname, '..'),
      stdio: 'inherit',
    })

    serverProcess.on('error', reject)

    // Give server time to start
    setTimeout(() => {
      resolve()
    }, 3000)
  })
}

async function waitForDatabase(maxAttempts = 30) {
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const client = new Client({
        host: 'localhost',
        port: 5433,
        user: 'test_user',
        password: 'test_password',
        database: 'test_db',
      })

      await client.connect()
      await client.query('SELECT 1')
      await client.end()

      console.log('✅ Database is ready!')
      return
    } catch (_error) {
      if (attempt === maxAttempts) {
        throw new Error('Timeout waiting for test database')
      }
      await new Promise((resolve) => setTimeout(resolve, 1000))
    }
  }
}
