import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const SECRET = 'a-valid-secret-for-the-startup-test';

/** Starts the built API, as production does, with exactly these variables. */
async function start(environment: Record<string, string>) {
  const main = resolve(import.meta.dirname, '../dist/main.js');
  const api = spawn(process.execPath, [main], { env: environment });
  let output = '';
  const listening = new Promise<'listening'>((done) => {
    for (const stream of [api.stdout, api.stderr]) {
      stream.on('data', (chunk) => {
        output += chunk;
        if (output.includes('successfully started')) done('listening');
      });
    }
  });
  const closed = once(api, 'close');

  const outcome = await Promise.race([listening, closed.then(() => 'stopped' as const)]);
  api.kill();
  await closed;
  return { outcome, exitCode: api.exitCode, output };
}

describe('starting the API', () => {
  it('starts with valid variables', async () => {
    const { outcome, output } = await start({ API_SECRET: SECRET, PORT: '0' });

    expect(outcome).toBe('listening');
    expect(output).not.toContain(SECRET);
  });

  it.each([
    ['a missing secret', 'API_SECRET', {}],
    ['an empty secret', 'API_SECRET', { API_SECRET: '' }],
    ['a short secret', 'API_SECRET', { API_SECRET: 'too-short' }],
    ['a secret no header can carry', 'API_SECRET', { API_SECRET: `${SECRET}\n` }],
    ['an invalid port', 'PORT', { API_SECRET: SECRET, PORT: 'not-a-port' }],
    ['an empty port', 'PORT', { API_SECRET: SECRET, PORT: '' }],
    ['a port out of range', 'PORT', { API_SECRET: SECRET, PORT: '70000' }],
  ])('stops and names the variable for %s', async (_, name, environment) => {
    const { outcome, exitCode, output } = await start(environment);

    expect(outcome).toBe('stopped');
    expect(exitCode).toBe(1);
    expect(output).toContain(name);
    for (const value of Object.values(environment)) {
      if (value) expect(output).not.toContain(value.trim());
    }
  });

  it('names every wrong variable at once', async () => {
    const { output } = await start({ PORT: 'not-a-port' });

    expect(output).toContain('API_SECRET');
    expect(output).toContain('PORT');
  });

  it('logs each entry as one line of JSON', async () => {
    const { output } = await start({});
    const levels = output.trim().split('\n').map((line) => JSON.parse(line).level);

    expect(levels).toContain('error');
  });
});
