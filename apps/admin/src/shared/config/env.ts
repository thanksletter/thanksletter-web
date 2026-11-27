import { z } from 'zod';

const clientEnvSchema = z.object({
  VITE_THANKSLETTER_API_URL: z.union([z.url(), z.literal('')]).default(''),
});

export const env = clientEnvSchema.parse(import.meta.env);
