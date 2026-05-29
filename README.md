# CDP Engine

Enterprise-grade Customer Data Platform and Segmentation Engine for B2B SaaS.

Enables tenants to define custom user profile schemas, enforce runtime data integrity, and run real-time segmentation queries over 1M+ user records per tenant.

## Architecture

```
apps/
  web/        Next.js tenant portal (schema builder, segment builder UI)
  api/        NestJS API (schema validation, profile ingestion, segmentation)
packages/
  core/       Shared types, SegmentQueryTranslator (DSL → ES query)
  db/         Prisma schema + migrations
  ai/         Agent skills, tools, prompts (Vercel AI SDK)
infra/        AWS CDK stacks
docs/
  decisions/  Architecture Decision Records (ADRs)
.kiro/
  steering/   Persistent AI context (product, tech-stack, conventions, roadmap)
  specs/      Feature specs
  hooks/      Automation hooks
```

## Getting Started

### Prerequisites

- [Docker](https://docs.docker.com/get-docker/) and Docker Compose
- [Node.js](https://nodejs.org/) 20+
- [pnpm](https://pnpm.io/) 9+

### 1. Configure environment

```bash
cp .env.example .env
# Edit .env if needed — defaults work for local Docker setup
```

### 2. Start infrastructure

```bash
docker compose up -d   # PostgreSQL 16, Elasticsearch 8, Redis 7
```

### 3. Install dependencies

```bash
pnpm install
```

### 4. Run database migrations

```bash
pnpm --filter @cdp/db db:migrate
pnpm --filter @cdp/db db:generate
```

### 5. Start the API

```bash
pnpm --filter @cdp/api dev
```

The API will be available at `http://localhost:3000`. Health check: `GET /health`.

### Running tests

```bash
pnpm --filter @cdp/api test          # run once
pnpm --filter @cdp/api test:watch    # watch mode
```

## Key Concepts

- **Schema-per-tenant**: each tenant defines their own user profile fields via the portal
- **AJV validation**: tenant schemas are compiled to validators and cached in Redis
- **Outbox pattern**: profile writes are atomically paired with outbox events, synced to Elasticsearch by a BullMQ worker
- **Index-per-tenant**: Elasticsearch index `tenant_profiles_{tenantId}` per tenant for full isolation
- **Segment DSL**: the UI produces a JSON condition tree; `SegmentQueryTranslator` converts it to Elasticsearch query DSL

## Steering Files

See `.kiro/steering/` for AI context files:
- `product.md` — what this is and who it's for
- `tech-stack.md` — all technology choices
- `conventions.md` — coding standards and patterns
- `roadmap.md` — what's built and what's next
