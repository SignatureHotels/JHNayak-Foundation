import { AsyncLocalStorage } from 'async_hooks';

import { Injectable } from '@nestjs/common';
import { PinoLogger } from 'nestjs-pino';

/**
 * @RequestContextData
 * @description - The shape of our request context
 */
export interface RequestContextData {
  /**
   * This will be the traceId of the request
   * Unique to the request
   * @default 'NO-TRACE'
   */
  traceId: string;

  /**
   * This will be the logger instance that will be used to log the request context
   */
  logger: PinoLogger | Console;

  /**
   * This will be the name of the application
   * @default 'NestJSAppLogger'
   */
  appName: string;

  /**
   * This will be the flag to enable performance logging
   * This will log duration of the request/method in the logs
   * @default false
   */
  enablePerformanceLogging: boolean;

  /**
   * Threshold in ms to determine a slow request
   * @default 3000
   */
  slowRequestThreshold: number;

  /**
   * This will be the headers of the request
   * @default {}
   */
  headers: Record<string, string | string[]>;

  /**
   * This will be the request id
   * @default 'NO-REQUEST-ID'
   */
  reqId: string;
}

/**
 * @requestContext
 * @description - A global request context for the application.
 * Used for logging the request context.
 */
export const requestContext = new AsyncLocalStorage<RequestContextData>();

/**
 * @RequestContextService
 * @description - A service that manages the request context for the application.
 * Used for logging the request context.
 */
@Injectable()
export class RequestContextService {
  /**
   * Runs a new asynchronous context.
   * @param data The data to store for the context.
   * @param callback The function to execute within the new context.
   */
  run<T>(data: RequestContextData, callback: () => T): T {
    return requestContext.run(data, callback);
  }

  /**
   * Gets the data from the current asynchronous context.
   * Returns undefined if the code is not running within a context.
   */
  getData(): RequestContextData | undefined {
    return requestContext.getStore();
  }

  /**
   * This will be the traceId of the request
   * Unique to the request
   */
  get traceId(): string | undefined {
    return requestContext.getStore()?.traceId;
  }

  /**
   * This will be the name of the application
   */
  get appName(): string | undefined {
    return requestContext.getStore()?.appName;
  }
}
