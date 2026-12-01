# Static build served by nginx. Coolify builds from this file.
FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
ARG SITE_URL
# Optional: with a key set in Coolify, each deploy refreshes the video list first.
# If YouTube is unreachable the committed list is used and the build carries on.
ARG YOUTUBE_API_KEY
RUN if [ -n "$YOUTUBE_API_KEY" ]; then YOUTUBE_API_KEY=$YOUTUBE_API_KEY node tools/youtube-sync.mjs || echo 'YouTube sync failed, using the committed list'; fi
ENV SITE_URL=$SITE_URL
# Set ALLOW_INDEXING=true only on the live domain, so previews stay out of search results.
ARG ALLOW_INDEXING
ENV ALLOW_INDEXING=$ALLOW_INDEXING
ARG PUBLIC_SUPABASE_URL
ARG PUBLIC_SUPABASE_ANON_KEY
ENV PUBLIC_SUPABASE_URL=$PUBLIC_SUPABASE_URL PUBLIC_SUPABASE_ANON_KEY=$PUBLIC_SUPABASE_ANON_KEY
RUN npm run build

FROM nginx:1.27-alpine
COPY deploy/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
