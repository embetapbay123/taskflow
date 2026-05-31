FROM node:22-alpine AS base
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1

FROM base AS deps
COPY package.json package-lock.json ./
COPY apps/web/package.json ./apps/web/package.json
RUN npm ci

FROM deps AS builder
ENV DATABASE_URL=file:./dev.db
COPY . .
RUN npm run db:generate
RUN npm run db:push
RUN npm run db:seed
RUN npm run build

FROM base AS development
ENV DATABASE_URL=file:./dev.db
COPY package.json package-lock.json ./
COPY apps/web/package.json ./apps/web/package.json
RUN npm ci
COPY . .
EXPOSE 3000
CMD ["sh", "-c", "npm run db:generate && npm run db:push && npm run db:seed && npm run dev:host"]

FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV DATABASE_URL=file:./dev.db
ENV NEXT_TELEMETRY_DISABLED=1

COPY --from=builder /app/apps/web/.next/standalone ./
COPY --from=builder /app/apps/web/.next/static ./apps/web/.next/static
COPY --from=builder /app/apps/web/public ./apps/web/public
COPY --from=builder /app/apps/web/prisma ./apps/web/prisma
COPY --from=builder /app/apps/web/.env.example ./apps/web/.env.example

EXPOSE 3000
CMD ["node", "apps/web/server.js"]
