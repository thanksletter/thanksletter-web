FROM node:24-alpine AS base
ENV PNPM_HOME=/pnpm
ENV PATH=$PNPM_HOME:$PATH
ENV SKIP_INSTALL_SIMPLE_GIT_HOOKS=1
RUN apk add --no-cache libc6-compat && corepack enable
WORKDIR /repo

FROM base AS prune
COPY . .
RUN pnpm dlx turbo@2 prune @thanksletter/web --docker

FROM base AS build
COPY --from=prune /repo/out/json/ .
RUN --mount=type=cache,id=pnpm,target=/pnpm/store pnpm install --frozen-lockfile
COPY --from=prune /repo/out/full/ .
COPY tsconfig.base.json ./
ARG THANKSLETTER_API_URL
ARG APP_VERSION=local
ENV NEXT_TELEMETRY_DISABLED=1
RUN --mount=type=cache,id=next,target=/repo/apps/web/.next/cache \
  [ -n "$THANKSLETTER_API_URL" ] || unset THANKSLETTER_API_URL; pnpm --filter @thanksletter/web build

FROM node:24-alpine AS runner
ARG APP_VERSION=local
ARG THANKSLETTER_API_URL
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV HOSTNAME=0.0.0.0
ENV PORT=3000
ENV APP_VERSION=$APP_VERSION
ENV THANKSLETTER_API_URL=${THANKSLETTER_API_URL:-http://127.0.0.1:8090}
WORKDIR /app
COPY --from=build --chown=node:node /repo/apps/web/.next/standalone ./
COPY --from=build --chown=node:node /repo/apps/web/.next/static ./apps/web/.next/static
COPY --from=build --chown=node:node /repo/apps/web/public ./apps/web/public
USER node
EXPOSE 3000
CMD ["node", "apps/web/server.js"]
