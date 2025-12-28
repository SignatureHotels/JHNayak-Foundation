import {
  DEFAULT_APP_NAME,
  DEFAULT_SLOW_REQUEST_THRESHOLD,
} from './logger.constants';
import { requestContext } from './request-context.service';

export interface InfoOptions {
  /**
   * This will include the arguments in the log
   */
  includeArgs?: boolean;

  /**
   * This will include the return value in the log
   */
  includeReturn?: boolean;
}

function calculateDuration(startTime: number) {
  return Date.now() - startTime;
}

function isPromiseLike<T>(value: any): value is Promise<T> {
  return value && typeof value.then === 'function';
}

export function LogMethod(options: InfoOptions = {}): MethodDecorator {
  const { includeArgs = true, includeReturn = false } = options;

  return function <T, F extends (...args: any[]) => any>(
    target: object,
    propertyKey: string | symbol,
    descriptor: PropertyDescriptor
  ) {
    const originalMethod = descriptor.value;

    descriptor.value = function (
      this: T,
      ...args: Parameters<F>
    ): ReturnType<F> {
      // --- 1. Initial Setup (Done Once) ---
      const className = target.constructor.name;
      const methodName = String(propertyKey);
      const requestContextData = requestContext.getStore();
      const logger = requestContextData?.logger || console;
      const appName = requestContextData?.appName || DEFAULT_APP_NAME;
      const traceId = requestContextData?.traceId || 'NO-TRACE';
      const enablePerformanceLogging =
        requestContextData?.enablePerformanceLogging || false;
      const slowRequestThreshold =
        requestContextData?.slowRequestThreshold ||
        DEFAULT_SLOW_REQUEST_THRESHOLD;
      const startTime = enablePerformanceLogging ? Date.now() : 0;

      const baseLog = { traceId, className, methodName };

      // --- 2. Centralized Logging Functions ---

      /** Handles logging for successful outcomes (sync or async) */
      const logInfo = (result: ReturnType<F>) => {
        const duration = calculateDuration(startTime);
        const perfLog = enablePerformanceLogging
          ? { duration, slowMethod: duration > slowRequestThreshold }
          : {};
        const logResult = includeReturn ? { result } : {};

        logger.info(
          { ...baseLog, ...logResult, ...perfLog },
          `${appName} : ${traceId} : ${className}->${methodName} RETURN`
        );
      };

      /** Handles logging for errors (sync or async) */
      const logError = (err: Error) => {
        const duration = calculateDuration(startTime);
        const perfLog = enablePerformanceLogging
          ? { duration, slowMethod: duration > slowRequestThreshold }
          : {};

        logger.error(
          { ...baseLog, error: err.message, stack: err.stack, ...perfLog },
          `${appName} : ${traceId} : ${className}->${methodName} ERROR`
        );
      };

      // --- 3. Execution Logic ---

      // Log method entry
      if (includeArgs) {
        logger.info(
          { ...baseLog, args },
          `${appName} : ${traceId} : ${className}->${methodName} METHOD_ENTRY`
        );
      }

      try {
        const result: ReturnType<F> = originalMethod.apply(this, args);

        // Handle async methods
        if (isPromiseLike(result)) {
          return result
            .then((data: ReturnType<F>) => {
              logInfo(data);
              return data;
            })
            .catch((err: Error) => {
              logError(err);
              throw err; // Re-throw the error
            });
        }

        // Handle sync methods
        logInfo(result);
        return result;
      } catch (err) {
        logError(err as Error);
        throw err; // Re-throw the error
      }
    };

    return descriptor;
  };
}
