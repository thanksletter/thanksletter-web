import { z } from 'zod';

const serverEnvSchema = z.object({
  THANKSLETTER_API_URL: z.url().default('http://127.0.0.1:8080'),
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

export function parseServerEnv(source: Record<string, string | undefined>): ServerEnv {
  return serverEnvSchema.parse(source);
}
