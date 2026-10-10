import * as crypto from 'crypto';

export function hashIp(ip: string | undefined, salt: string): string {
  if (!ip) return '';
  const now = new Date();
  const yyyy = now.getUTCFullYear();
  const mm = String(now.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(now.getUTCDate()).padStart(2, '0');
  const dateStr = `${yyyy}-${mm}-${dd}`;

  return crypto
    .createHash('sha256')
    .update(`${ip}${salt}${dateStr}`)
    .digest('hex');
}
