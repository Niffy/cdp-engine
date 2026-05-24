import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from "@nestjs/common";
import type { Request, Response } from "express";

type ErrorResponse = {
  statusCode: number;
  error: string;
  message: string;
};

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    const statusCode =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;

    const message =
      exception instanceof HttpException
        ? this.extractMessage(exception)
        : "Internal server error";

    const error = HttpStatus[statusCode] ?? "UNKNOWN";

    const body: ErrorResponse = { statusCode, error, message };

    if (statusCode >= 500) {
      console.error(`[${request.method}] ${request.url}`, exception);
    }

    response.status(statusCode).json(body);
  }

  private extractMessage(exception: HttpException): string {
    const res = exception.getResponse();
    if (typeof res === "string") return res;
    if (typeof res === "object" && res !== null && "message" in res) {
      const msg = (res as Record<string, unknown>)["message"];
      return Array.isArray(msg) ? msg.join(", ") : String(msg);
    }
    return exception.message;
  }
}
