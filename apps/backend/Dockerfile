# The Medusa backend: one image for the server and the worker containers
# (MEDUSA_WORKER_MODE picks which). Build it from the repo root, where the
# lockfile is:
#   docker build -f apps/backend/Dockerfile -t hunters-grill-backend .

FROM node:22-bookworm-slim AS base
WORKDIR /app
ENV NPM_CONFIG_UPDATE_NOTIFIER=false NPM_CONFIG_FUND=false NPM_CONFIG_FETCH_RETRIES=5 \
  NPM_CONFIG_FETCH_RETRY_MAXTIMEOUT=120000

# Only the manifests, so a code change doesn't reinstall every dependency.
FROM base AS manifests
COPY package.json package-lock.json ./
COPY apps/backend/package.json apps/backend/
COPY apps/storefront/package.json apps/storefront/

FROM manifests AS build
RUN --mount=type=cache,target=/root/.npm npm ci --workspace @dtc/backend
COPY apps/backend apps/backend
RUN cd apps/backend && npx medusa build

# The same install without the build tools.
FROM build AS prod-deps
RUN npm prune --omit=dev --workspace @dtc/backend \
  && mkdir -p apps/backend/node_modules

FROM base AS runtime
ENV NODE_ENV=production PATH=/app/node_modules/.bin:$PATH
COPY --from=prod-deps /app/node_modules ./node_modules
COPY --from=prod-deps /app/apps/backend/node_modules ./apps/backend/node_modules
COPY --from=build /app/apps/backend/.medusa/server ./apps/backend/.medusa/server
WORKDIR /app/apps/backend/.medusa/server
# Product images when R2 isn't configured. Production mounts a volume here.
RUN mkdir -p static && chown node:node static
USER node
EXPOSE 9000
HEALTHCHECK --interval=15s --timeout=5s --start-period=60s --retries=5 \
  CMD node -e "fetch('http://127.0.0.1:9000/health').then(r=>process.exit(r.ok?0:1),()=>process.exit(1))"
CMD ["medusa", "start"]
