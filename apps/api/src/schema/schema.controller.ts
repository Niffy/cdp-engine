import { Body, Controller, ForbiddenException, Get, Param, Post, Req } from "@nestjs/common";
import type { Request } from "express";
import { SchemaService } from "./schema.service";
import { UpsertSchemaDto } from "./dto/upsert-schema.dto";

@Controller("tenants/:tenantId/schema")
export class SchemaController {
  constructor(private readonly schemaService: SchemaService) {}

  @Post()
  upsert(
    @Param("tenantId") tenantId: string,
    @Body() dto: UpsertSchemaDto,
    @Req() req: Request & { tenantId?: string },
  ): Promise<Record<string, unknown>> {
    this.assertTenant(req, tenantId);
    return this.schemaService.upsert(tenantId, dto);
  }

  @Get()
  get(
    @Param("tenantId") tenantId: string,
    @Req() req: Request & { tenantId?: string },
  ): Promise<Record<string, unknown>> {
    this.assertTenant(req, tenantId);
    return this.schemaService.get(tenantId);
  }

  private assertTenant(req: Request & { tenantId?: string }, tenantId: string): void {
    if (req.tenantId !== tenantId) {
      throw new ForbiddenException("Tenant mismatch");
    }
  }
}
