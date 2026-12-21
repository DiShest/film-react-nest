import { JsonLogger } from './json.logger';

describe('JsonLogger', () => {
  const logger = new JsonLogger();

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('форматирует сообщение и дополнительные параметры в JSON', () => {
    expect(
      JSON.parse(logger.formatMessage('log', { id: 1 }, 'FilmsService')),
    ).toEqual({
      level: 'log',
      message: { id: 1 },
      optionalParams: ['FilmsService'],
    });
  });

  it('сохраняет сообщение и стек ошибки', () => {
    const error = new Error('test error');
    expect(JSON.parse(logger.formatMessage('error', error))).toEqual({
      level: 'error',
      message: {
        name: 'Error',
        message: 'test error',
        stack: error.stack,
      },
      optionalParams: [],
    });
  });

  it.each([
    ['log', 'log'],
    ['error', 'error'],
    ['warn', 'warn'],
    ['debug', 'debug'],
    ['verbose', 'log'],
    ['fatal', 'error'],
  ] as const)('выводит уровень %s через console.%s', (level, method) => {
    const spy = jest.spyOn(console, method).mockImplementation(() => undefined);

    logger[level]('test', 'Context');

    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy).toHaveBeenCalledWith(
      JSON.stringify({
        level,
        message: 'test',
        optionalParams: ['Context'],
      }),
    );
  });
});
