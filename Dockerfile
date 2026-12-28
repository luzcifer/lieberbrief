# ==============================================================================
# Liebespost — Produktions-Docker-Image inkl. lokalem Gemma 3 4B (ohne Ollama)
# ==============================================================================
FROM node:22-slim

ARG LLAMA_CPP_TAG=b13733
ARG DOWNLOAD_GEMMA_AT_BUILD=true
ARG GEMMA_MODEL_URL=https://huggingface.co/bartowski/google_gemma-3-4b-it-GGUF/resolve/main/google_gemma-3-4b-it-Q4_K_M.gguf

RUN apt-get update \
  && apt-get install -y --no-install-recommends curl ca-certificates libgomp1 libstdc++6 tar \
  && rm -rf /var/lib/apt/lists/*

# llama-server (CPU/AVX2) installieren — kein Ollama nötig
RUN mkdir -p /opt/llama \
  && curl -fsSL "https://github.com/ggml-org/llama.cpp/releases/download/${LLAMA_CPP_TAG}/llama-${LLAMA_CPP_TAG}-bin-ubuntu-x64.tar.gz" -o /tmp/llama.tar.gz \
  && tar -xzf /tmp/llama.tar.gz -C /opt/llama --strip-components=1 \
  && rm -f /tmp/llama.tar.gz \
  && chmod +x /opt/llama/llama-server

# Gemma 3 4B Instruct (Q4_K_M, ~2,5 GB) beim Container-Build herunterladen
# (liegt vor COPY . ., damit Code-Updates den Modell-Layer cachen können)
RUN mkdir -p /opt/models \
  && if [ "$DOWNLOAD_GEMMA_AT_BUILD" = "true" ]; then \
       echo "Lade Gemma 3 4B (Q4_K_M) herunter..." \
       && curl -fSL --retry 5 --retry-delay 5 "$GEMMA_MODEL_URL" -o /opt/models/gemma-3-4b-it-Q4_K_M.gguf; \
     fi \
  && chmod -R a+rX /opt/llama /opt/models

WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm install --include=dev --no-audit --no-fund --legacy-peer-deps

COPY . .
RUN npm run build \
  && mkdir -p /app/data/uploads /app/data/audio /app/data/backups /app/data/models \
  && chmod +x /app/docker-entrypoint.sh \
  && chmod -R a+rX /app/package.json /app/server.ts /app/server /app/src /app/dist \
  && chown -R node:node /app/data

ENV NODE_ENV=production
ENV PORT=3000
ENV DATA_DIR=/app/data
ENV AI_PROVIDER=auto
ENV LOCAL_LLM_URL=http://127.0.0.1:8080
ENV LOCAL_LLM_PORT=8080
ENV LOCAL_LLM_MODEL_PATH=/opt/models/gemma-3-4b-it-Q4_K_M.gguf
ENV LOCAL_LLM_THREADS=2
ENV LOCAL_LLM_CTX=2048
ENV LOCAL_LLM_IDLE_TIMEOUT_SEC=300

USER node

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:3000/api/health').then((r)=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

CMD ["/app/docker-entrypoint.sh"]
