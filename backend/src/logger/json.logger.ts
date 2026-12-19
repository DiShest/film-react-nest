import { Injectable, LogLevel } from '@nestjs/common';
import { StructuredLogger } from './structured.logger';

@Injectable()
export class JsonLogger extends StructuredLogger {
  formatMessage(
    level: LogLevel,
    message: unknown,
    ...optionalParams: unknown[]
  ): string {
    return JSON.stringify({
      level,
      message: JSON.parse(this.serialize(message)) as unknown,
      optionalParams: optionalParams.map(
        (param) => JSON.parse(this.serialize(param)) as unknown,
      ),
    });
  }
}
