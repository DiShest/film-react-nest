import { TSKVLogger } from './tskv.logger';

describe('TSKVLogger', () => {
  const logger = new TSKVLogger();

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('разделяет пары ключ-значение табуляцией', () => {
    expect(logger.formatMessage('log', 'test', 'Context')).toBe(
      'level=log\tmessage=test\toptionalParams=["Context"]',
    );
  });

  it('экранирует управляющие символы, сохраняя одну запись', () => {
    expect(logger.formatMessage('warn', 'a\tb\nc\rd\\e\0f')).toBe(
      'level=warn\tmessage=a\\tb\\nc\\rd\\\\e\\0f\toptionalParams=[]',
    );
  });

  it('представляет объект строковым значением', () => {
    expect(logger.formatMessage('log', { id: 1 })).toBe(
      'level=log\tmessage={"id":1}\toptionalParams=[]',
    );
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
      `level=${level}\tmessage=test\toptionalParams=["Context"]`,
    );
  });
});
