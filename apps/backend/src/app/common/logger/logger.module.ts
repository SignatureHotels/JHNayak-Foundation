import {
  DynamicModule,
  Global,
  MiddlewareConsumer,
  Module,
  ModuleMetadata,
  NestModule,
  RequestMethod,
} from '@nestjs/common';
import { LoggerModule as PinoLoggerModule } from 'nestjs-pino';
import {
  APP_LOGGER_MODULE_OPTIONS,
  AppLoggerModuleOptions,
  DEFAULT_APP_NAME,
} from './logger.constants';
import { pinoHttpConfig } from './pino-http.config';
import { RequestContextMiddleware } from './request-context.middleware';
import {
  requestContext,
  RequestContextService,
} from './request-context.service';

export interface AppLoggerModuleAsyncOptions
  extends Pick<ModuleMetadata, 'imports'> {
  useFactory: (
    ...args: any[]
  ) => Promise<AppLoggerModuleOptions> | AppLoggerModuleOptions;
  inject?: any[];
}

@Global()
@Module({})
export class AppLoggerModule implements NestModule {
  static forRoot(options: AppLoggerModuleOptions = {}): DynamicModule {
    const mergedOptions: AppLoggerModuleOptions = {
      appName: DEFAULT_APP_NAME,
      logLevel: 'info',
      ...options,
    };

    return {
      module: AppLoggerModule,
      imports: [
        PinoLoggerModule.forRoot({
          pinoHttp: pinoHttpConfig(mergedOptions, requestContext),
        }),
      ],
      providers: [
        RequestContextService,
        {
          provide: APP_LOGGER_MODULE_OPTIONS,
          useValue: mergedOptions,
        },
      ],
      exports: [RequestContextService, PinoLoggerModule],
    };
  }

  static forRootAsync(options: AppLoggerModuleAsyncOptions): DynamicModule {
    return {
      module: AppLoggerModule,
      imports: [
        PinoLoggerModule.forRootAsync({
          imports: options.imports,
          inject: options.inject,
          useFactory: async (...args: any[]) => {
            const loggerOptions = await options.useFactory(...args);
            const mergedOptions: AppLoggerModuleOptions = {
              appName: DEFAULT_APP_NAME,
              logLevel: 'info',
              ...loggerOptions,
            };
            return {
              pinoHttp: pinoHttpConfig(mergedOptions, requestContext),
            };
          },
        }),
      ],
      providers: [
        RequestContextService,
        {
          provide: APP_LOGGER_MODULE_OPTIONS,
          useFactory: options.useFactory,
          inject: options.inject,
        },
      ],
      exports: [RequestContextService, PinoLoggerModule],
    };
  }

  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(RequestContextMiddleware)
      .forRoutes({ path: '*', method: RequestMethod.ALL });
  }
}
