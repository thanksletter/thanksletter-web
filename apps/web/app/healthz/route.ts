import { parseServerEnv } from '@/shared/config/env';

export const dynamic = 'force-dynamic';

export function GET() {
  return Response.json({ status: 'ok', version: parseServerEnv(process.env).APP_VERSION });
}
