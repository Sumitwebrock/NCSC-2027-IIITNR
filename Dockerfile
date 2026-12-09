# ---------- build ----------
FROM node:20-alpine AS build
RUN apk add --no-cache openssl
WORKDIR /app
COPY package*.json ./
COPY prisma ./prisma
COPY client/package*.json ./client/
RUN npm ci && npm --prefix client ci
COPY . .
RUN npm run build && npm prune --omit=dev

# ---------- runtime ----------
FROM node:20-alpine
# openssl for Prisma, pg_dump for in-app backups, tzdata for IST timestamps
RUN apk add --no-cache openssl postgresql16-client tzdata
ENV NODE_ENV=production TZ=Asia/Kolkata PORT=5001
WORKDIR /app
COPY --from=build /app/package*.json ./
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/prisma ./prisma
COPY --from=build /app/scripts ./scripts
COPY --from=build /app/dist-server ./dist-server
COPY --from=build /app/client/dist ./client/dist
RUN mkdir -p backups uploads && chown -R node:node backups uploads
USER node
EXPOSE 5001
HEALTHCHECK --interval=30s --timeout=5s --retries=3 CMD wget -qO- http://127.0.0.1:5001/api/health || exit 1
# Apply pending migrations (never drops data), then start. No demo seed here.
CMD ["sh", "-c", "./node_modules/.bin/prisma migrate deploy && node dist-server/index.js"]
