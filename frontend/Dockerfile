# Build the TanStack Start console with Nitro's Node server preset, then serve
# it behind nginx on port 80 so /api proxies same-origin to the backend.
FROM node:22-alpine AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
# Baked in at build time; nginx proxies /api to the backend so there is no CORS.
ENV VITE_API_BASE=/api
ENV NITRO_PRESET=node-server
RUN npm run build

FROM nginx:1.27-alpine
RUN apk add --no-cache nodejs
WORKDIR /app

COPY --from=build /app/.output ./.output
COPY nginx.conf /etc/nginx/conf.d/default.conf

ENV HOST=127.0.0.1
ENV PORT=3000
EXPOSE 80

CMD ["sh", "-c", "nginx && exec node /app/.output/server/index.mjs"]
