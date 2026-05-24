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

```bash
pnpm install
pnpm dev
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
