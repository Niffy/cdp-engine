import { beforeEach, describe, expect, it, vi } from "vitest";
import { ConfigService } from "@nestjs/config";
import { NotFoundException } from "@nestjs/common";
import { SchemaService } from "./schema.service";

// Mock @cdp/db prisma
vi.mock("@cdp/db", () => ({
  prisma: {
    schemaDefinition: {
      findFirst: vi.fn(),
      upsert: vi.fn(),
    },
  },
}));

// Mock ioredis
vi.mock("ioredis", () => {
  const Redis = vi.fn().mockImplementation(() => {
    const store = new Map<string, string>();
    return {
      on: vi.fn(),
      quit: vi.fn().mockResolvedValue("OK"),
      get: vi.fn((key: string) => Promise.resolve(store.get(key) ?? null)),
      setex: vi.fn((key: string, _ttl: number, value: string) => {
        store.set(key, value);
        return Promise.resolve("OK");
      }),
      del: vi.fn((key: string) => {
        store.delete(key);
        return Promise.resolve(1);
      }),
    };
  });
  return { default: Redis };
});

import { prisma } from "@cdp/db";

const mockPrisma = prisma.schemaDefinition as unknown as {
  findFirst: ReturnType<typeof vi.fn>;
  upsert: ReturnType<typeof vi.fn>;
};

const TENANT_ID = "tenant-123";
const SCHEMA = { type: "object", properties: { name: { type: "string" } } };

function makeService(): SchemaService {
  const config = { get: vi.fn().mockReturnValue("redis://localhost:6379") } as unknown as ConfigService;
  const svc = new SchemaService(config);
  svc.onModuleInit();
  return svc;
}

describe("SchemaService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("upsert", () => {
    it("creates first version when no existing schema", async () => {
      mockPrisma.findFirst.mockResolvedValue(null);
      mockPrisma.upsert.mockResolvedValue({ tenantId: TENANT_ID, version: 1, schema: SCHEMA });

      const svc = makeService();
      const result = await svc.upsert(TENANT_ID, { schema: SCHEMA });

      expect(mockPrisma.upsert).toHaveBeenCalledWith(
        expect.objectContaining({ create: expect.objectContaining({ version: 1 }) }),
      );
      expect(result).toEqual(SCHEMA);
    });

    it("increments version when schema already exists", async () => {
      mockPrisma.findFirst.mockResolvedValue({ version: 2 });
      mockPrisma.upsert.mockResolvedValue({ tenantId: TENANT_ID, version: 3, schema: SCHEMA });

      const svc = makeService();
      await svc.upsert(TENANT_ID, { schema: SCHEMA });

      expect(mockPrisma.upsert).toHaveBeenCalledWith(
        expect.objectContaining({ create: expect.objectContaining({ version: 3 }) }),
      );
    });
  });

  describe("get", () => {
    it("returns schema from DB and caches it", async () => {
      mockPrisma.findFirst.mockResolvedValue({ schema: SCHEMA });

      const svc = makeService();
      const result = await svc.get(TENANT_ID);

      expect(result).toEqual(SCHEMA);
      expect(mockPrisma.findFirst).toHaveBeenCalledOnce();
    });

    it("returns cached schema without hitting DB on second call", async () => {
      mockPrisma.findFirst.mockResolvedValue({ schema: SCHEMA });

      const svc = makeService();
      await svc.get(TENANT_ID);
      await svc.get(TENANT_ID);

      // DB only called once; second call served from Redis cache
      expect(mockPrisma.findFirst).toHaveBeenCalledOnce();
    });

    it("throws NotFoundException when no schema exists", async () => {
      mockPrisma.findFirst.mockResolvedValue(null);

      const svc = makeService();
      await expect(svc.get(TENANT_ID)).rejects.toThrow(NotFoundException);
    });
  });

  describe("getValidator", () => {
    it("returns a compiled AJV validator", async () => {
      mockPrisma.findFirst.mockResolvedValue({ schema: SCHEMA });

      const svc = makeService();
      const validate = await svc.getValidator(TENANT_ID);

      expect(validate({ name: "Alice" })).toBe(true);
      expect(validate({ name: 123 })).toBe(false);
    });

    it("returns cached validator on second call", async () => {
      mockPrisma.findFirst.mockResolvedValue({ schema: SCHEMA });

      const svc = makeService();
      const v1 = await svc.getValidator(TENANT_ID);
      const v2 = await svc.getValidator(TENANT_ID);

      expect(v1).toBe(v2);
    });
  });
});
