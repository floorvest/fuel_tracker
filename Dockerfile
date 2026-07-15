# Stage 1: deps - install dependencies with cached layer
FROM node:22-alpine AS deps
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm install --ignore-scripts

# Stage 2: builder - copy source, run codegen, then build
FROM node:22-alpine AS builder
WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Prisma generate (skipped via --ignore-scripts in deps stage)
RUN npx prisma generate

# Build Next.js (ESLint + TS checks disabled in next.config.ts)
RUN npm run build

# Stage 3: production - minimal runtime
FROM node:22-alpine AS production
WORKDIR /app

ENV NODE_ENV=production

RUN apk add --no-cache wget

RUN addgroup -S appgroup && adduser -S appuser -G appgroup

COPY entrypoint.sh ./
RUN chmod +x entrypoint.sh

COPY --from=builder /app/package.json ./
COPY --from=builder /app/next.config.ts ./
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/prisma ./prisma

RUN chown -R appuser:appgroup /app

USER appuser

EXPOSE 3000

ENTRYPOINT ["/app/entrypoint.sh"]