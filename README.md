# TaskFlow KPI

Pragmatic MVP implementation derived from `TASKFLOW_KPI_MASTER_PLAN.md`.

## Scope

- Phase 0 foundation for the web app
- Phase 1 MVP task management
- Persistence foundation for organization, project, task, and KPI modules
- Next.js + React implementation
- Vietnamese-first UI with optional English toggle

## Run

```bash
npm install --cache .npm-cache
npm run db:push
npm run db:seed
npm run dev
```

## Docker Dev

```bash
docker compose up --build
```

App runs at [http://localhost:3000](http://localhost:3000) and healthcheck is available at [http://localhost:3000/api/health](http://localhost:3000/api/health).

## Enterprise Scaffold

The default local runtime still uses SQLite for fast bootstrapping, but the repo now includes a PostgreSQL + Redis scaffold so the app can move toward the target architecture without breaking the MVP flow.

1. Copy [apps/web/.env.postgres.example](/C:/taskflow-kpi/apps/web/.env.postgres.example) to `apps/web/.env.postgres`
2. Start the enterprise stack:

```bash
docker compose -f docker-compose.yml -f docker-compose.enterprise.yml up --build
```

3. Push and seed Prisma against PostgreSQL:

```bash
npm run db:push:pg
npm run db:seed:pg
```

Useful enterprise commands:

- `npm run db:validate:pg`
- `npm run db:push:pg`
- `npm run db:seed:pg`
- `npm run docker:enterprise`
- `npm run worker`

The enterprise overlay now includes a dedicated background worker for queued automations, report exports, scheduled reports, and digest jobs. The health endpoint reports Redis and queue status in addition to the core application check.

## CI

GitHub Actions workflow lives at [.github/workflows/ci.yml](/C:/taskflow-kpi/.github/workflows/ci.yml) and verifies:

- Prisma generate / push / seed
- ESLint
- TypeScript typecheck
- Next.js production build
- Docker Compose config
- Docker production image build
