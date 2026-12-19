import { Injectable, LogLevel } from '@nestjs/common';
import { StructuredLogger } from './structured.logger';

@Injectable()
export class TSKVLogger extends StructuredLogger {
  private escape(value: unknown): string {
    const text = typeof value === 'string' ? value : this.serialize(value);

    return text
      .replace(/\\/g, '\\\\')
      .replace(/\t/g, '\\t')
      .replace(/\n/g, '\\n')
      .replace(/\r/g, '\\r')
      .replace(/\0/g, '\\0');
  }

  formatMessage(
    level: LogLevel,
    message: unknown,
    ...optionalParams: unknown[]
  ): string {
    return [
      `level=${level}`,
      `message=${this.escape(message)}`,
      `optionalParams=${this.escape(optionalParams)}`,
    ].join('\t');
  }
}
