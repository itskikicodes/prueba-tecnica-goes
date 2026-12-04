import {
  BadRequestException,
  HttpException,
  PayloadTooLargeException,
} from '@nestjs/common';
import {
  INVALID_JSON,
  PAYLOAD_TOO_LARGE,
  toBodyParserException,
  UNSUPPORTED_ENCODING,
} from './json-body-parser';

function parserError(type: string): Error {
  return Object.assign(new SyntaxError('mensaje técnico'), { type });
}

describe('toBodyParserException', () => {
  it('traduce el JSON mal formado a 400', () => {
    const result = toBodyParserException(parserError('entity.parse.failed'));
    expect(result).toBeInstanceOf(BadRequestException);
    expect(result).toHaveProperty('message', INVALID_JSON);
  });

  it('traduce el body demasiado grande a 413', () => {
    const result = toBodyParserException(parserError('entity.too.large'));
    expect(result).toBeInstanceOf(PayloadTooLargeException);
    expect(result).toHaveProperty('message', PAYLOAD_TOO_LARGE);
  });

  it.each(['encoding.unsupported', 'charset.unsupported'])(
    'traduce %s a 415',
    (type) => {
      const result = toBodyParserException(parserError(type));
      expect(result).toBeInstanceOf(HttpException);
      expect(result).toHaveProperty('message', UNSUPPORTED_ENCODING);
      expect(result instanceof HttpException && result.getStatus()).toBe(415);
    },
  );

  it('deja pasar los demás errores sin cambios', () => {
    const error = new Error('otro');
    expect(toBodyParserException(error)).toBe(error);
  });
});
