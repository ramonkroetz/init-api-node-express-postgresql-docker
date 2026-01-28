import { execSync } from 'node:child_process'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

export default async function globalTeardown() {
  console.log('🧹 Starting global test teardown...')

  try {
    // Kill any remaining server processes
    try {
      execSync('pkill -f "tsx src/server.ts"', {
        cwd: path.join(__dirname, '..'),
        stdio: 'ignore',
      })
    } catch {
      // Process might not be running
    }

    // Stop test database
    console.log('📦 Removing test database container...')
    execSync('docker compose -f docker-compose.test.yml down -v', {
      cwd: path.join(__dirname, '..'),
      stdio: 'inherit',
    })

    console.log('✅ Global teardown completed!')
  } catch (error) {
    console.error('❌ Error in global teardown:', error)
    throw error
  }
}
