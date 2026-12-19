import { LoggerService, LogLevel } from '@nestjs/common';
import { inspect } from 'node:util';

export abstract class StructuredLogger implements LoggerService {
  protected abstract formatMessage(
    level: LogLevel,
    message: unknown,
    ...optionalParams: unknown[]
  ): string;

  protected serialize(value: unknown): string {
    try {
      return (
        JSON.stringify(value, (_key, item: unknown) => {
          if (item instanceof Error) {
            return {
              name: item.name,
              message: item.message,
              stack: item.stack,
            };
          }
          return typeof item === 'bigint' ? item.toString() : item;
        }) ?? JSON.stringify(String(value))
      );
    } catch {
      return JSON.stringify(inspect(value));
    }
  }

  log(message: unknown, ...optionalParams: unknown[]): void {
    console.log(this.formatMessage('log', message, ...optionalParams));
  }

  error(message: unknown, ...optionalParams: unknown[]): void {
    console.error(this.formatMessage('error', message, ...optionalParams));
  }

  warn(message: unknown, ...optionalParams: unknown[]): void {
    console.warn(this.formatMessage('warn', message, ...optionalParams));
  }

  debug(message: unknown, ...optionalParams: unknown[]): void {
    console.debug(this.formatMessage('debug', message, ...optionalParams));
  }

  verbose(message: unknown, ...optionalParams: unknown[]): void {
    console.log(this.formatMessage('verbose', message, ...optionalParams));
  }

  fatal(message: unknown, ...optionalParams: unknown[]): void {
    console.error(this.formatMessage('fatal', message, ...optionalParams));
  }
}
