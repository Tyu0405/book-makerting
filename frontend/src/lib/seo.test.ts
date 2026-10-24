import { describe, expect, it } from 'vitest';
import { serializeJsonLd } from './seo';

describe('serializeJsonLd', () => {
  it('không cho phép thoát khỏi thẻ <script> bằng </script>', () => {
    const out = serializeJsonLd({ headline: '</script><script>alert(1)</script>' });
    expect(out).not.toContain('<');
    expect(out).not.toContain('>');
    expect(out).toContain('\\u003c/script\\u003e');
  });

  it('escape &, U+2028 và U+2029', () => {
    const out = serializeJsonLd({ a: 'x & y\u2028\u2029' });
    expect(out).toBe('{"a":"x \\u0026 y\\u2028\\u2029"}');
  });

  it('vẫn parse lại được thành dữ liệu gốc', () => {
    const data = { name: 'Sách <hay> & "đẹp"', n: 1, list: ['</script>'] };
    expect(JSON.parse(serializeJsonLd(data))).toEqual(data);
  });
});
