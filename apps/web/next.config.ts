import { fileURLToPath } from 'node:url';

import type { NextConfig } from 'next';

import { parseServerEnv } from './src/shared/config/env';

const { THANKSLETTER_API_URL } = parseServerEnv(process.env);

const config: NextConfig = {
  output: 'standalone',
  outputFileTracingRoot: fileURLToPath(new URL('../../', import.meta.url)),
  outputFileTracingIncludes: {
    '/og/share': ['./node_modules/pretendard/dist/public/static/Pretendard-Bold.otf'],
  },
  transpilePackages: ['@thanksletter/ui', '@thanksletter/utils', '@thanksletter/api'],
  rewrites() {
    return Promise.resolve([
      { source: '/api/:path*', destination: `${THANKSLETTER_API_URL}/api/:path*` },
    ]);
  },
};

export default config;
