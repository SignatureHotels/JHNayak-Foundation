import { Inject, Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response } from 'express';
import { PinoLogger } from 'nestjs-pino';
import { v4 as uuidv4 } from 'uuid';

import {
  APP_LOGGER_MODULE_OPTIONS,
  DEFAULT_SLOW_REQUEST_THRESHOLD,
  type AppLoggerModuleOptions,
} from './logger.constants';
import { RequestContextService } from './request-context.service';

/**
 * @RequestContextMiddleware
 * @description - A middleware that sets up the request context for the application.
 * Used for logging the request context.
 */
@Injectable()
export class RequestContextMiddleware implements NestMiddleware {
  constructor(
    private readonly contextService: RequestContextService,
    private readonly logger: PinoLogger,
    @Inject(APP_LOGGER_MODULE_OPTIONS)
    private readonly options: AppLoggerModuleOptions
  ) {}

  use(req: Request, res: Response, next: () => void) {
    // Extract entity information from headers
    // const { entityId, entityUuid } = extractEntityInfo(req);

    const reqId: string =
      (req.headers['x-request-id'] as string) || 'NO-REQUEST-ID';

    // Generate a unique traceId for the request
    const traceId = uuidv4();

    const appName = this.options.appName || 'NestJSAppLogger';

    const headers = req.headers;

    const reqLog = {
      traceId,
      method: req.method,
      url: req.url,
      ...(req.query ? { query: req.query } : {}),
      ...(req.body ? { body: req.body } : {}),
      ...('cookies' in req && req.cookies ? { cookies: req.cookies } : {}),
    };

    this.logger.info(reqLog, `${appName} : ${traceId} : REQUEST_START`);

    // Run the rest of the request lifecycle within the context
    this.contextService.run(
      {
        traceId,
        headers: headers as Record<string, string>,
        logger: this.logger,
        appName,
        enablePerformanceLogging: Boolean(
          this.options.enablePerformanceLogging
        ),
        slowRequestThreshold:
          this.options.slowRequestThreshold ?? DEFAULT_SLOW_REQUEST_THRESHOLD,
        reqId: reqId as string,
      },
      next
    );
  }
}
