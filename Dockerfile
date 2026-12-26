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

# #2508: derive the commit sha from the checkout so /release.json needs no hand-set build arg.
# .dockerignore lets only .git/HEAD, packed-refs and refs through. "Dockerfile" in the COPY
# keeps the step valid when there is no .git at all (sha then stays "unknown").
FROM alpine:3.21 AS gitsha
COPY Dockerfile .gi[t] /g/
RUN cd /g && h=$(cat HEAD 2>/dev/null || true); \
    case "$h" in \
      "ref: "*) r=${h#ref: }; s=$(cat "$r" 2>/dev/null || grep -F " $r" packed-refs 2>/dev/null | cut -d' ' -f1);; \
      *) s=$h;; \
    esac; \
    echo "${s:-unknown}" | cut -c1-7 > /sha

FROM nginx:1.30.7-alpine AS runtime
COPY deploy/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /repo/apps/docs/dist /usr/share/nginx/html
COPY --from=gitsha /sha /tmp/sha
# /release.json (#1981, #2508): which commit is running, read from the checkout above.
# GIT_SHA (Dokploy build arg) is only a fallback when no .git reached the build; a stale
# hand-set value must not override the real commit. built_at is always the build time.
ARG GIT_SHA=unknown
RUN SHA=$(cat /tmp/sha); \
    if [ "$SHA" = unknown ] && [ -n "$GIT_SHA" ]; then SHA=$(echo "$GIT_SHA" | cut -c1-7); fi; \
    BT=$(date -u +%Y-%m-%dT%H:%M:%SZ); \
    printf '{"app":"svg-motion","sha":"%s","built_at":"%s"}\n' "$SHA" "$BT" > /usr/share/nginx/html/release.json \
 && rm /tmp/sha
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 CMD wget -qO- http://127.0.0.1/healthz || exit 1
