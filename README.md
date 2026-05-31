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

## CI

GitHub Actions workflow lives at [.github/workflows/ci.yml](/C:/taskflow-kpi/.github/workflows/ci.yml) and verifies:

- Prisma generate / push / seed
- ESLint
- TypeScript typecheck
- Next.js production build
- Docker Compose config
- Docker production image build
