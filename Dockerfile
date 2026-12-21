# ==============================================================================
# Liebespost — Schnelles Produktions-Docker-Image für NAS / Self-Hosting
# ==============================================================================
FROM node:22-slim

WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm install --include=dev --no-audit --no-fund --legacy-peer-deps

COPY . .
RUN npm run build \
  && mkdir -p /app/data/uploads \
  && chmod -R a+rX /app/package.json /app/server.ts /app/server /app/src /app/dist \
  && chown -R node:node /app/data

ENV NODE_ENV=production
ENV PORT=3000
ENV DATA_DIR=/app/data

USER node

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:3000/api/health').then((r)=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

CMD ["./node_modules/.bin/tsx", "server.ts"]
