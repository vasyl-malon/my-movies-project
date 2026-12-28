import type { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import { AppModule } from '../../app.module.js';
import type { Config } from '../../config/config.js';
import { CONFIG } from '../../config/config.module.js';
import { configureApp } from '../../configure-app.js';

export const API_SECRET = 'a-secret-that-only-the-tests-know';

/** Starts the whole API for tests over HTTP. Close it when they are done. */
export async function startApi(): Promise<NestExpressApplication> {
  const config: Config = { API_SECRET, PORT: 0 };
  const module = await Test.createTestingModule({ imports: [AppModule] })
    .overrideProvider(CONFIG)
    .useValue(config)
    .compile();

  const app = module.createNestApplication<NestExpressApplication>();
  configureApp(app);
  await app.init();
  return app;
}
