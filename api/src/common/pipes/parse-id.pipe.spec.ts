import { BadRequestException } from '@nestjs/common';
import { INVALID_ID, ParseIdPipe } from './parse-id.pipe';

describe('ParseIdPipe', () => {
  const pipe = new ParseIdPipe();

  it.each([
    ['1', 1],
    ['007', 7],
    ['0', 0],
    ['99999999999', 99999999999],
  ])('acepta "%s"', (value, expected) => {
    expect(pipe.transform(value)).toBe(expected);
  });

  it.each(['abc', '1.5', '-1', '1e3', ' 1', '', '0x1A'])(
    'rechaza "%s" con 400',
    (value) => {
      expect(() => pipe.transform(value)).toThrow(BadRequestException);
      expect(() => pipe.transform(value)).toThrow(INVALID_ID);
    },
  );
});
