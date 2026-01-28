import { spawn } from 'node:child_process'

import { getDatabaseUrl } from './config'

// Build DATABASE_URL from env variables
process.env.DATABASE_URL = getDatabaseUrl()

// Run node-pg-migrate with the built DATABASE_URL
const args = process.argv.slice(2)
const child = spawn('node-pg-migrate', args, { stdio: 'inherit' })

child.on('exit', (code) => {
  process.exit(code)
})
