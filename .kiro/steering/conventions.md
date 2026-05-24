# Conventions

## TypeScript
- Strict mode enabled everywhere (`"strict": true`)
- No `any` — use `unknown` and narrow explicitly
- Prefer `type` over `interface` for data shapes; use `interface` only for extensible contracts
- All async functions must handle errors explicitly — no unhandled promise rejections

## Naming
- **Files**: `kebab-case.ts`
- **Classes / Types**: `PascalCase`
- **Functions / variables**: `camelCase`
- **Constants**: `SCREAMING_SNAKE_CASE`
- **Database tables**: `snake_case` (Prisma maps to camelCase in code)
- **Elasticsearch indices**: `tenant_profiles_{tenantId}` (lowercase, underscores)
- **Environment variables**: `SCREAMING_SNAKE_CASE`

## NestJS API
- One module per domain (e.g., `SchemaModule`, `ProfileModule`, `SegmentModule`)
- DTOs live in `dto/` within their module folder; validated with `class-validator`
- Services contain business logic; controllers are thin (parse input, call service, return response)
- Use `@nestjs/config` for all config — never read `process.env` directly outside config files
- Guards handle auth; interceptors handle logging/response shaping

## Multi-Tenancy
- Every API request must resolve a `tenantId` from the JWT — enforced via a global `TenantGuard`
- Never query across tenants — all DB queries must include a `tenantId` filter
- Elasticsearch index name is always derived from `tenantId`, never passed in from the client

## Database (Prisma)
- Migrations are committed to source control (`prisma/migrations/`)
- Never use `prisma db push` in production — always run migrations
- Outbox events table: `outbox_events` with columns `id`, `tenant_id`, `event_type`, `payload`, `processed_at`

## Segmentation Query Translation
- The segment builder UI produces a JSON condition tree (internal DSL)
- `packages/core` owns the `SegmentQueryTranslator` that converts the DSL to an Elasticsearch query DSL
- Never build Elasticsearch queries inline in the API — always go through the translator

## Error Handling
- Use a global NestJS exception filter to normalize error responses: `{ error: string, message: string, statusCode: number }`
- Validation errors (AJV / class-validator) return `400` with field-level detail
- Tenant not found / unauthorized returns `403`, not `404` (avoid tenant enumeration)

## Testing
- Unit tests co-located with source: `foo.service.spec.ts` next to `foo.service.ts`
- Integration tests in `__tests__/` at the app root
- Test file naming: `*.spec.ts` (unit), `*.test.ts` (integration/E2E)

## Commits
- Conventional Commits: `feat:`, `fix:`, `chore:`, `docs:`, `test:`, `refactor:`
- Scope is the package or app: `feat(api):`, `fix(db):`, `chore(web):`
