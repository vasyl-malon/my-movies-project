import { createHash, timingSafeEqual } from 'node:crypto';
import type { RequestHandler } from 'express';

const HEADER = 'X-Api-Secret';

/** Refuses every request that Next.js did not send (ADR 0005). */
export function requireApiSecret(secret: string): RequestHandler {
  const expected = digest(secret);

  return (request, response, next) => {
    // Comparing digests takes the same time whatever was sent, so it gives no hint of the secret.
    if (timingSafeEqual(digest(request.get(HEADER) ?? ''), expected)) {
      next();
      return;
    }
    response.status(403).json({ statusCode: 403, message: 'Forbidden' });
  };
}

function digest(value: string): Buffer {
  return createHash('sha256').update(value).digest();
}
