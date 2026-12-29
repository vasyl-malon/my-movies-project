import { z } from 'zod';

// Every variable here is described in `.env.example`.
const schema = z.object({
  // Only characters that arrive unchanged in a header.
  API_SECRET: z.string().regex(/^[\x21-\x7e]{32,}$/),
  // 0 lets the system choose a free port.
  PORT: z
    .string()
    .regex(/^\d+$/)
    .transform(Number)
    .pipe(z.int().max(65535))
    .default(3001),
});

export type Config = z.infer<typeof schema>;

/** Checks every variable, and names all the wrong ones in one error. */
export function readConfig(environment: NodeJS.ProcessEnv): Config {
  const result = schema.safeParse(environment);
  if (result.success) return result.data;

  // Only names. Zod's own messages could repeat a value, and these are secrets.
  const names = new Set(result.error.issues.map(({ path }) => String(path[0])));
  const problems = [...names].map((name) => `${name} is ${environment[name] ? 'invalid' : 'missing'}`);
  throw new Error(`Wrong environment variables: ${problems.join(', ')}. See apps/api/.env.example.`);
}
