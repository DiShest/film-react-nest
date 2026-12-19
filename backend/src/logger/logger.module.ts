import { LoggerService, Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { DevLogger } from './dev.logger';
import { JsonLogger } from './json.logger';
import { TSKVLogger } from './tskv.logger';

export const APP_LOGGER = Symbol('APP_LOGGER');

@Module({
  imports: [ConfigModule],
  providers: [
    {
      provide: APP_LOGGER,
      inject: [ConfigService],
      useFactory: (config: ConfigService): LoggerService => {
        switch (config.get<string>('LOGGER_FORMAT', 'dev')) {
          case 'json':
            return new JsonLogger();
          case 'tskv':
            return new TSKVLogger();
          default:
            return new DevLogger();
        }
      },
    },
  ],
  exports: [APP_LOGGER],
})
export class LoggerModule {}
