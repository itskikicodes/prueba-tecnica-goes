# Imagen de la API (NestJS). Se construye desde docker-compose.yml.
# Al arrancar ejecuta las migraciones y luego la aplicación compilada.

FROM node:22-slim AS base
# Corepack instala la versión de pnpm fijada en package.json (packageManager).
ENV COREPACK_ENABLE_DOWNLOAD_PROMPT=0
RUN corepack enable
WORKDIR /app/api
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./

# Dependencias completas + compilación.
FROM base AS build
RUN pnpm install --frozen-lockfile
COPY nest-cli.json tsconfig.json tsconfig.build.json ./
COPY src ./src
RUN pnpm build

# Solo dependencias de producción (typeorm incluye el CLI de migraciones).
FROM base AS prod-deps
RUN pnpm install --frozen-lockfile --prod

FROM node:22-slim AS runtime
ENV NODE_ENV=production \
    TZ=UTC
WORKDIR /app/api
COPY --from=prod-deps /app/api/node_modules ./node_modules
COPY --from=build /app/api/dist ./dist
COPY package.json ./
# El CSV de la carga inicial se monta en /app/data (ver docker-compose.yml):
# dist/load/load.js lo busca en ../../../data/productos.csv.
USER node
EXPOSE 3000
CMD ["sh", "-c", "node node_modules/typeorm/cli.js migration:run -d dist/database/data-source.js && exec node dist/main.js"]
