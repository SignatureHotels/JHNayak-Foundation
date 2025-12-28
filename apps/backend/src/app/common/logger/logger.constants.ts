import { Level } from 'pino';

export const APP_LOGGER_MODULE_OPTIONS = 'APP_LOGGER_MODULE_OPTIONS';

export interface AppLoggerModuleOptions {
  /**
   * This will enable request logs for request start and end
   * @default true
   */
  logRequests?: boolean;

  /**
   * This will tell the logger to log at the specified level
   * @default 'error'
   */
  logLevel?: Level;

  /**
   * This will enable performance logging for request start and end
   * Once this enabled you can see duration
   * @default false
   */
  enablePerformanceLogging?: boolean;

  /**
   * This will enable logging of request headers
   * If false, headers will only be logged on error
   * @default false
   */
  logHeaders?: boolean;

  /**
   * Threshold in ms to determine a slow request
   * @default 3000
   */
  slowRequestThreshold?: number;

  /**
   * This will be the name of the application
   * For each log name will be prefixed with this name
   * @default 'NestJSAppLogger'
   */
  appName?: string;
}

export const DEFAULT_APP_NAME = 'NestJSAppLogger';

export const DEFAULT_SLOW_REQUEST_THRESHOLD = 3000;
