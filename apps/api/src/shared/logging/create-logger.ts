import { ConsoleLogger } from '@nestjs/common';

/**
 * The API's logger. Classes write to it through NestJS's own `Logger`.
 *
 * In a terminal it is easy to read. Anywhere else each entry is one line of JSON, so that a
 * stack trace stays together.
 */
export function createLogger(): ConsoleLogger {
  return new ConsoleLogger({ json: !process.stdout.isTTY });
}
