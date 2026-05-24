# Product: CDP & Segmentation Engine

## What It Is
An enterprise-grade Customer Data Platform (CDP) and Segmentation Engine for B2B SaaS applications. It enables B2B customers (tenants) to define custom user profile schemas, enforce runtime data integrity, and run real-time segmentation queries over millions of user records.

## Who It's For
- **Primary buyer**: B2B SaaS companies that need to understand and segment their own end-users.
- **End users of the platform**: Developers (via API/SDK) and non-technical operators (via the Tenant Portal UI).

## Core Value Propositions

### 1. Zero-Code Virtual Schema Builder
Each tenant defines their own user profile schema — custom fields, types, and constraints — without database migrations or downtime. Changes take effect instantly.

### 2. Runtime Schema Enforcement
When a tenant pushes a profile update, the platform compiles their schema into a runtime AJV validator and enforces strict type-safety before persisting. Writes are transactionally consistent via a PostgreSQL outbox pattern.

### 3. Real-Time Segmentation Engine
A visual drag-and-drop query builder lets tenants filter their user base on the fly:
- Simple/range queries (`age >= 30 AND country == 'US'`)
- Array containment (`interests contains 'gaming'`)
- Deep nested object queries (`billing.plan == 'enterprise' AND billing.seats_purchased > 50`)

Queries execute against per-tenant Elasticsearch indices for sub-second results at 1M+ users per tenant.

### 4. Enterprise-Ready Multi-Tenancy
- **Index-per-tenant** in Elasticsearch: no cross-tenant mapping conflicts, full performance isolation.
- **Outbox sync worker**: background process bulk-syncs PostgreSQL writes to Elasticsearch with zero data loss.

## Current Stage
Pre-MVP. Scaffolding and architecture definition phase.

## Out of Scope (for now)
- Identity resolution / ID stitching
- Event stream ingestion (clickstream, etc.)
- Built-in email/push campaign execution
