import { Global, type INestApplicationContext, Module } from '@nestjs/common';
import { type Config, readConfig } from './config.js';

export const CONFIG = Symbol('CONFIG');

@Global()
@Module({
  providers: [
    // A factory, so that the environment is read when the app starts and not when this file is
    // imported: the contract is generated without secrets (ADR 0011).
    { provide: CONFIG, useFactory: () => readConfig(process.env) },
  ],
  exports: [CONFIG],
})
export class ConfigModule {}

/** For code outside dependency injection. Classes inject `CONFIG` instead. */
export function getConfig(app: INestApplicationContext): Config {
  return app.get<Config>(CONFIG);
}
