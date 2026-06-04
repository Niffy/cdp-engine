import {
  Injectable,
  NotFoundException,
  OnModuleDestroy,
  OnModuleInit,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import Ajv, { ValidateFunction } from "ajv";
import Redis from "ioredis";
import { prisma } from "@cdp/db";
import type { UpsertSchemaDto } from "./dto/upsert-schema.dto";

const SCHEMA_CACHE_TTL_SECONDS = 300;

@Injectable()
export class SchemaService implements OnModuleInit, OnModuleDestroy {
  private readonly ajv = new Ajv();
  private readonly redis: Redis;
  private readonly validatorCache = new Map<string, ValidateFunction>();

  constructor(private readonly config: ConfigService) {
    this.redis = new Redis(this.config.get<string>("REDIS_URL", "redis://localhost:6379"));
  }

  onModuleInit(): void {
    this.redis.on("error", (err: Error) => {
      console.error("[SchemaService] Redis error", err.message);
    });
  }

  async onModuleDestroy(): Promise<void> {
    await this.redis.quit();
  }

  async upsert(tenantId: string, dto: UpsertSchemaDto): Promise<Record<string, unknown>> {
    const existing = await prisma.schemaDefinition.findFirst({
      where: { tenantId },
      orderBy: { version: "desc" },
    });

    const version = existing ? existing.version + 1 : 1;

    const definition = await prisma.schemaDefinition.upsert({
      where: { tenantId_version: { tenantId, version: 1 } },
      create: { tenantId, version, schema: dto.schema as unknown as object },
      update: { schema: dto.schema as unknown as object },
    });

    // Invalidate cache
    await this.redis.del(this.cacheKey(tenantId));
    this.validatorCache.delete(tenantId);

    return definition.schema as Record<string, unknown>;
  }

  async get(tenantId: string): Promise<Record<string, unknown>> {
    const cached = await this.redis.get(this.cacheKey(tenantId));
    if (cached !== null) {
      return JSON.parse(cached) as Record<string, unknown>;
    }

    const definition = await prisma.schemaDefinition.findFirst({
      where: { tenantId },
      orderBy: { version: "desc" },
    });

    if (!definition) {
      throw new NotFoundException(`No schema found for tenant ${tenantId}`);
    }

    const schema = definition.schema as Record<string, unknown>;
    await this.redis.setex(this.cacheKey(tenantId), SCHEMA_CACHE_TTL_SECONDS, JSON.stringify(schema));
    return schema;
  }

  async getValidator(tenantId: string): Promise<ValidateFunction> {
    if (this.validatorCache.has(tenantId)) {
      return this.validatorCache.get(tenantId)!;
    }

    const schema = await this.get(tenantId);
    const validate = this.ajv.compile(schema);
    this.validatorCache.set(tenantId, validate);
    return validate;
  }

  private cacheKey(tenantId: string): string {
    return `schema:${tenantId}`;
  }
}
