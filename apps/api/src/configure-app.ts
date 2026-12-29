import type { NestExpressApplication } from '@nestjs/platform-express';
import { getConfig } from './config/config.module.js';
import { requireApiSecret } from './shared/middleware/require-api-secret.js';

/** Everything around the modules. `main.ts` and the tests share it, so tests see the real app. */
export function configureApp(app: NestExpressApplication): void {
  const config = getConfig(app);

  // Middleware added here runs before NestJS's body parsers and guards. The secret check stays
  // first, because the Better Auth handler will not pass through guards (ADR 0009).
  app.use(requireApiSecret(config.API_SECRET));
}
