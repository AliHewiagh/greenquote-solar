import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Logger,
  HttpException,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { Request, Response } from 'express';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger('HTTP');

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const ctx = context.switchToHttp();
    const request = ctx.getRequest<Request>();
    const response = ctx.getResponse<Response>();

    const method = request.method;
    const url = request.url;
    const body = request.body as Record<string, unknown> | undefined;
    const userAgent = request.get('user-agent') || '';
    const startTime = Date.now();

    const bodyLog =
      body && typeof body === 'object' && Object.keys(body).length > 0
        ? ` Body: ${JSON.stringify(body)}`
        : '';

    this.logger.log(
      `Incoming Request: ${method} ${url} - ${userAgent}${bodyLog}`,
    );

    return next.handle().pipe(
      tap({
        next: () => {
          const duration = Date.now() - startTime;
          this.logger.log(
            `Outgoing Response: ${method} ${url} - ${response.statusCode} - ${duration}ms`,
          );
        },
        error: (error: unknown) => {
          const duration = Date.now() - startTime;
          const status =
            error instanceof HttpException ? error.getStatus() : 500;
          const message =
            error instanceof Error ? error.message : 'Unknown error';
          this.logger.error(
            `Request Failed: ${method} ${url} - ${status} - ${duration}ms - ${message}`,
          );
        },
      }),
    );
  }
}
