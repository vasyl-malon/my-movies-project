import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module.js';
import { getConfig } from './config/config.module.js';
import { configureApp } from './configure-app.js';
import { createLogger } from './shared/logging/create-logger.js';

// If anything fails here, NestJS logs the error and stops with exit code 1.
const app = await NestFactory.create<NestExpressApplication>(AppModule, { logger: createLogger() });
configureApp(app);
await app.listen(getConfig(app).PORT);
