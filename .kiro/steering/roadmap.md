# Roadmap

## Status Legend
- ✅ Done
- 🔄 In Progress
- 🔲 Not Started

---

## Phase 0 — Foundation (Current)
- ✅ Repo scaffold (monorepo, Turborepo, pnpm workspaces)
- ✅ Steering files (product, tech-stack, conventions, roadmap, backend-api)
- ✅ Root `package.json`, `tsconfig.base.json`, `turbo.json`
- ✅ Docker Compose: PostgreSQL 16, Elasticsearch 8, Redis 7
- ✅ Prisma schema: `Tenant`, `SchemaDefinition`, `UserProfile`, `OutboxEvent`
- ✅ `packages/core`: segment DSL types + `SegmentQueryTranslator`
- ✅ NestJS app bootstrap with health check, TenantGuard, global exception filter
- ✅ `dotenv-cli` wired into `@cdp/db` scripts so `DATABASE_URL` resolves from root `.env`
- 🔲 Prisma initial migration not yet created or applied — run `pnpm --filter @cdp/db db:migrate` to generate `prisma/migrations/` and apply to the database
- 🔲 Next.js app bootstrap with auth (NextAuth or Clerk) — deferred, backend-first

## Phase 1 — Schema Builder MVP
- 🔲 `POST /tenants/:id/schema` — create/update schema definition
- 🔲 `GET /tenants/:id/schema` — retrieve current schema
- 🔲 AJV validator compilation and Redis caching per tenant
- 🔲 Schema Builder UI (field list, add/edit/delete field, type picker)

## Phase 2 — Profile Ingestion
- 🔲 `POST /tenants/:id/profiles` — ingest/upsert user profile (validated against tenant schema)
- 🔲 `GET /tenants/:id/profiles/:userId` — fetch single profile
- 🔲 Outbox event written atomically on every profile write
- 🔲 BullMQ sync worker: reads outbox → bulk indexes into Elasticsearch

## Phase 3 — Segmentation    Engine
- 🔲 Internal segment condition DSL (JSON tree)
- 🔲 `SegmentQueryTranslator` in `packages/core` (DSL → Elasticsearch query DSL)
- 🔲 `POST /tenants/:id/segments/preview` — returns count + sample users
- 🔲 `POST /tenants/:id/segments` — save a named segment
- 🔲 Segment Builder UI (drag-and-drop condition builder using React Flow)

## Phase 4 — Enterprise Hardening
- 🔲 Per-tenant rate limiting
- 🔲 Audit log (all schema changes, segment saves)
- 🔲 Tenant provisioning API (create index, seed schema)
- 🔲 Elasticsearch index lifecycle management (ILM)
- 🔲 AWS CDK infra stack (ECS, RDS, OpenSearch, ElastiCache)

## Phase 5 — AI Layer
- 🔲 Natural language → segment query (AI translates plain English to condition DSL)
- 🔲 Schema suggestion agent (suggests fields based on tenant's industry/use case)
- 🔲 Anomaly detection on profile data quality

## Deferred / Backlog
- Event stream ingestion (clickstream)
- Identity resolution / ID stitching
- Built-in campaign execution (email, push)
- Webhook delivery on segment membership changes
