import type { NestExpressApplication } from '@nestjs/platform-express';
import type { Config } from './config/config.js';
import { CONFIG } from './config/config.module.js';
import { requireApiSecret } from './shared/middleware/require-api-secret.js';

/** Everything around the modules. `main.ts` and the tests share it, so tests see the real app. */
export function configureApp(app: NestExpressApplication): void {
  const config = app.get<Config>(CONFIG);

  // Middleware added here runs before NestJS's body parsers and guards. The secret check stays
  // first, because the Better Auth handler will not pass through guards (ADR 0009).
  app.use(requireApiSecret(config.API_SECRET));
}
