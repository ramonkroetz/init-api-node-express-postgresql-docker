import { exec } from 'node:child_process'

function checkPostgres() {
  exec('docker exec postgres-dev pg_isready --host localhost', (_, stdout) => {
    if (stdout.search('accepting connections') === -1) {
      process.stdout.write('.')
      checkPostgres()
      return
    }

    console.log('Postgres is ready and accepting connections!')
  })
}

console.log('Waiting Postgres to accept connections!')
checkPostgres()
