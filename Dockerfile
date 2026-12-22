FROM node:22-alpine AS build

RUN corepack enable && corepack prepare pnpm@10.33.0 --activate
WORKDIR /repo
COPY apps/docs/package.json apps/docs/pnpm-lock.yaml ./apps/docs/
RUN pnpm --dir apps/docs install --frozen-lockfile
COPY apps/docs ./apps/docs
# GA4 is public and only for the production image; test envs (.minions) pass an empty value.
# Local and CI builds outside Docker have no ID, so e2e runs never reach the GA property.
ARG VITE_GA_MEASUREMENT_ID=G-M9HXC6R1P8
ENV VITE_GA_MEASUREMENT_ID=$VITE_GA_MEASUREMENT_ID
RUN pnpm --dir apps/docs build

FROM nginx:1.30.7-alpine AS runtime
COPY deploy/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /repo/apps/docs/dist /usr/share/nginx/html
# /release.json (#1981): which commit is running. Declared late so a new GIT_SHA only
# rebuilds this layer, not the pnpm build. Set GIT_SHA as a build arg in Dokploy.
ARG GIT_SHA=unknown
ARG BUILT_AT=
RUN BT="${BUILT_AT:-$(date -u +%Y-%m-%dT%H:%M:%SZ)}" \
 && printf '{"app":"svg-motion","sha":"%s","built_at":"%s"}\n' "$GIT_SHA" "$BT" > /usr/share/nginx/html/release.json
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 CMD wget -qO- http://127.0.0.1/healthz || exit 1
