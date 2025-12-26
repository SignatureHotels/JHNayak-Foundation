import { AsyncLocalStorage } from 'async_hooks';

import { Params } from 'nestjs-pino';

import {
  AppLoggerModuleOptions,
  DEFAULT_SLOW_REQUEST_THRESHOLD,
} from './logger.constants';
import { RequestContextData } from './request-context.service';
import { Request, Response } from 'express';

function isSlowRequest(responseTime: number, slowRequestThreshold: number) {
  return responseTime > slowRequestThreshold;
}

export const pinoHttpConfig = (
  mergedOptions: AppLoggerModuleOptions,
  requestContext: AsyncLocalStorage<RequestContextData>
): Params['pinoHttp'] => ({
  /**
   * Disable pino-http's default serializers.
   * We disable these to prevent logging of the full request and response objects,
   * which can be very large and may contain sensitive information (such as headers or cookies).
   * Impact: Request and response details will not appear in logs, which may hinder debugging
   * if detailed request/response information is needed. Only minimal log information will be available.
   */
  serializers: {
    req: () => undefined,
    res: () => undefined,
  },
  customLogLevel(req: Request, res: Response) {
    if (res?.statusCode && res.statusCode >= 400) {
      return 'error';
    }
    return 'info';
  },

  transport:
    process.env.NODE_ENV !== 'production'
      ? {
          target: 'pino-pretty',
          options: {
            colorize: true,
          },
        }
      : undefined,

  redact: {
    paths: ['headers.authorization', 'headers.cookie'],
    censor: 'REDACTED',
  },

  timestamp: () => `,"time":"${new Date().toISOString()}"`,

  mixin() {
    const context = requestContext.getStore();
    return {
      traceId: context?.traceId,
      appName: context?.appName,
      reqId: context?.reqId,
    };
  },

  level: mergedOptions.logLevel,

  customSuccessMessage: (req: Request, res: Response) => {
    const context = requestContext.getStore();
    return `${mergedOptions.appName}: ${
      context?.traceId
    } : ${req.method?.toUpperCase()} REQUEST_END`;
  },

  customErrorMessage: (req: Request, res: Response, err: Error) => {
    const context = requestContext.getStore();
    return `${mergedOptions.appName}: ${
      context?.traceId
    } : ${req.method?.toUpperCase()} REQUEST_ERROR`;
  },

  customSuccessObject: (req: Request, res: Response, val: any) => {
    const context = requestContext.getStore();
    const slowRequest = isSlowRequest(
      val.responseTime,
      mergedOptions.slowRequestThreshold ?? DEFAULT_SLOW_REQUEST_THRESHOLD
    );

    const successLog: Record<string, any> = {
      duration: `${val.responseTime}ms`,
      slowRequest,
      statusCode: res.statusCode,
    };
    if (
      (mergedOptions.logHeaders || res.statusCode >= 400) &&
      context?.headers
    ) {
      successLog.headers = context?.headers;
    }
    return successLog;
  },

  customErrorObject: (req: Request, res: Response, err: Error, val: any) => {
    const context = requestContext.getStore();
    const slowRequest = isSlowRequest(
      val.responseTime,
      mergedOptions.slowRequestThreshold ?? DEFAULT_SLOW_REQUEST_THRESHOLD
    );
    const errorLog: Record<string, any> = {
      duration: `${val.responseTime}ms`,
      slowRequest,
      error: err.message,
      statusCode: res.statusCode,
    };

    if (context?.headers) {
      errorLog.headers = context.headers;
    }

    return errorLog;
  },
});
