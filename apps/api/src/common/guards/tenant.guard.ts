import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import type { Request } from "express";

export const PUBLIC_KEY = "isPublic";

/**
 * Global guard that extracts tenantId from the JWT and attaches it to the request.
 * Routes decorated with @Public() bypass this guard.
 *
 * NOTE: JWT verification is a stub — wire in a real JWT library when auth is implemented.
 */
@Injectable()
export class TenantGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const isPublic = this.reflector.getAllAndOverride<boolean>(PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) return true;

    const request = context.switchToHttp().getRequest<Request & { tenantId?: string }>();
    const tenantId = this.extractTenantId(request);

    if (!tenantId) {
      throw new ForbiddenException("Missing or invalid tenant credentials");
    }

    request.tenantId = tenantId;
    return true;
  }

  private extractTenantId(request: Request): string | null {
    const auth = request.headers["authorization"];
    if (!auth?.startsWith("Bearer ")) return null;

    // TODO: replace with real JWT verification (e.g. @nestjs/jwt)
    // For now, decode the payload without verification for local dev
    try {
      const token = auth.slice(7);
      const payload = JSON.parse(
        Buffer.from(token.split(".")[1] ?? "", "base64url").toString("utf8")
      ) as Record<string, unknown>;
      const tenantId = payload["tenantId"];
      return typeof tenantId === "string" && tenantId.length > 0 ? tenantId : null;
    } catch {
      return null;
    }
  }
}
