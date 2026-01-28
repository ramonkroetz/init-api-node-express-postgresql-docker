import path from 'node:path'
import { fileURLToPath } from 'node:url'
import express from 'express'
import fileRouter from 'express-file-routing'
import { connect, disconnect } from './database/connection.js'
import { errorHandler } from './middleware/error.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const app = express()

// Parse APP_DOMAIN
const appDomain = new URL(process.env.APP_DOMAIN || 'http://localhost:5001')
const PORT = Number(appDomain.port || (appDomain.protocol === 'https:' ? 443 : 80))
const HOST = appDomain.hostname

// Middleware
app.use(express.json())

// Setup file-based routes
await fileRouter(app, {
  directory: path.join(__dirname, 'routes'),
})

// Error handling middleware (must be last)
app.use(errorHandler)

// Start server with database connection
async function start() {
  try {
    await connect()

    app.listen(PORT, HOST, () => {
      console.log(`✅ Server running at ${appDomain.origin}`)
    })

    // Graceful shutdown
    process.on('SIGTERM', async () => {
      console.log('SIGTERM received, shutting down...')
      await disconnect()
      process.exit(0)
    })
  } catch (error) {
    console.error('Error starting server:', error)
    process.exit(1)
  }
}

start()
