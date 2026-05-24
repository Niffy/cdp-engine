# Tech Stack

## Monorepo
- **Turborepo** — task orchestration and caching
- **pnpm workspaces** — package management
- **TypeScript** — all packages and apps, strict mode

## Frontend (`apps/web`)
- **Next.js 14** (App Router)
- **Tailwind CSS** + **shadcn/ui** — styling and components
- **React Query (TanStack Query)** — server state
- **Zustand** — client state (segment builder UI)
- **React Flow** — drag-and-drop segment condition builder

## Backend (`apps/api`)
- **NestJS** — framework (modules, guards, pipes)
- **AJV** — runtime JSON Schema validation (compiled per-tenant schema)
- **Prisma** — ORM for PostgreSQL
- **BullMQ** — outbox sync worker queue (backed by Redis)

## Data Layer (`packages/db`)
- **PostgreSQL** — source of truth: tenants, schema definitions, user profiles, outbox events
- **Elasticsearch 8** — search/segmentation layer, one index per tenant (`tenant_profiles_{tenantId}`)
- **Redis** — BullMQ queue backend + short-lived cache (compiled AJV validators)

## AI Layer (`packages/ai`)
- **Vercel AI SDK** — agent orchestration and streaming
- **OpenAI GPT-4o** — default model
- Skills and tools are plain TypeScript functions registered with the agent

## Infrastructure (`infra/`)
- **AWS CDK (TypeScript)** — all infrastructure as code
- **ECS Fargate** — API and sync worker containers
- **RDS PostgreSQL** — managed database
- **OpenSearch Service** — managed Elasticsearch-compatible cluster
- **ElastiCache Redis** — managed Redis
- **CloudFront + S3** — Next.js static assets (or Vercel for web app)

## Testing
- **Vitest** — unit and integration tests (all packages)
- **Playwright** — E2E tests (`apps/web`)
- **Supertest** — API integration tests (`apps/api`)

## CI/CD
- **GitHub Actions** — lint, test, build, deploy pipeline
