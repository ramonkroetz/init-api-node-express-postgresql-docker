# Node.js Express API with PostgreSQL and Docker

A TypeScript-based REST API built with Express.js and PostgreSQL, containerized with Docker. Features file-based routing, database migrations, and comprehensive testing setup.

## Tech Stack

- **Runtime:** Node.js
- **Framework:** Express.js 5
- **Language:** TypeScript
- **Database:** PostgreSQL 16
- **Containerization:** Docker & Docker Compose
- **Testing:** Jest + Supertest
- **Code Quality:** Biome (linting & formatting)
- **Migrations:** node-pg-migrate
- **Validation:** Zod

## Project Structure

```
├── src/
│   ├── server.ts                 # Application entry point
│   ├── database/
│   │   ├── config.ts             # Database configuration
│   │   ├── connection.ts         # Connection pool management
│   │   ├── migrate.ts            # Migration runner
│   │   ├── waitForPostgres.ts    # Database health check
│   │   └── migrations/           # SQL migration files
│   ├── infra/
│   │   ├── error.ts              # Custom error classes
│   │   └── handleApiRequest.ts   # Request handler wrapper
│   ├── middleware/
│   │   └── error.ts              # Error handling middleware
│   └── routes/                   # File-based API routes
│       ├── health.ts             # Example routes
│       ├── index.ts
│       ├── transfer.ts
│       └── users/
│           ├── [id].ts           # Dynamic route for user by ID
│           └── index.ts
├── tests/
│   ├── routes/                   # API endpoint tests
│   ├── api.ts                    # Test utilities
│   ├── database.ts               # Database test helpers
│   ├── setup.ts                  # Test environment setup
│   ├── globalSetup.mjs           # Jest global setup
│   └── globalTeardown.mjs        # Jest global teardown
├── docker-compose.yml            # Development environment
├── docker-compose.test.yml       # Test environment
├── tsconfig.json                 # TypeScript configuration
├── biome.json                    # Biome configuration
└── jest.config.mjs               # Jest configuration
```

## Features

- **File-based Routing:** Automatic route generation using `express-file-routing`
- **Type Safety:** Full TypeScript support with strict type checking
- **Database Migrations:** SQL-based migrations with node-pg-migrate
- **Error Handling:** Centralized error handling with custom error classes
- **Input Validation:** Schema validation using Zod
- **Graceful Shutdown:** Proper cleanup of database connections
- **Testing:** Comprehensive test suite with isolated test database
- **Code Quality:** Automated linting and formatting with Biome

## Prerequisites

- Node.js 24+ installed with NVM 
- Docker & Docker Compose
- npm

## Environment Setup

Create environment files:

### `.env.dev` (Development)
```env
POSTGRES_USER=your_user
POSTGRES_PASSWORD=your_password
POSTGRES_DB=your_database
PGHOST=localhost
PGPORT=5432
PGUSER=your_user
PGPASSWORD=your_password
PGDATABASE=your_database
APP_DOMAIN=http://localhost:5001
```

### `.env.test` (Testing)
```env
POSTGRES_USER=test_user
POSTGRES_PASSWORD=test_password
POSTGRES_DB=test_database
PGHOST=localhost
PGPORT=5433
PGUSER=test_user
PGPASSWORD=test_password
PGDATABASE=test_database
APP_DOMAIN=http://localhost:5002
```

## Installation

```bash
nvm install #(.nvmrc)
npm install
```

## Running the Application

### Development Mode

```bash
npm run dev
```

This command will:
1. Start PostgreSQL container
2. Wait for database to be ready
3. Run pending migrations
4. Start the development server

### Manual Steps

Start services:
```bash
npm run services:up
```

Stop services:
```bash
npm run services:stop
```

Tear down services (with volume cleanup):
```bash
npm run services:down
```

## Database Migrations

Create a new migration:
```bash
npm run migrate:create <migration_name>
```

Run pending migrations:
```bash
npm run migrations:up
```

## Testing

Run all tests:
```bash
npm test
```

Run tests in watch mode:
```bash
npm run test:watch
```

Generate coverage report:
```bash
npm run test:coverage
```

Run tests with verbose output:
```bash
npm run test:verbose
```

## Code Quality

Run all linting:
```bash
npm run lint
```

Format code:
```bash
npm run biome:format
```

Check TypeScript types:
```bash
npm run lint:ts
```

## Building for Production

```bash
npm run build
```

This compiles TypeScript files to JavaScript in the `dist` directory with comments removed.

## API Routes

The API uses file-based routing. Routes are automatically generated from the `src/routes/` directory structure.

## Docker Configuration

### Development
- Container: `postgres-dev`
- Port: 5432
- Image: postgres:16.0-alpine3.18
- Volume: `postgres_dev_data`

### Testing
Configured via `docker-compose.test.yml` for isolated test environment.

## License

ISC
