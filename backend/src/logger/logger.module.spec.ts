import { ConfigService } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import { DevLogger } from './dev.logger';
import { JsonLogger } from './json.logger';
import { APP_LOGGER, LoggerModule } from './logger.module';
import { TSKVLogger } from './tskv.logger';

describe('LoggerModule', () => {
  it.each([
    ['dev', DevLogger],
    ['json', JsonLogger],
    ['tskv', TSKVLogger],
    ['unknown', DevLogger],
    [undefined, DevLogger],
  ] as const)(
    'выбирает нужный логгер для значения %s',
    async (format, Logger) => {
      const get = jest
        .fn()
        .mockImplementation(
          (_key: string, defaultValue: string) => format ?? defaultValue,
        );
      const moduleRef = await Test.createTestingModule({
        imports: [LoggerModule],
      })
        .overrideProvider(ConfigService)
        .useValue({ get })
        .compile();

      try {
        expect(moduleRef.get(APP_LOGGER)).toBeInstanceOf(Logger);
        expect(get).toHaveBeenCalledWith('LOGGER_FORMAT', 'dev');
      } finally {
        await moduleRef.close();
      }
    },
  );
});
