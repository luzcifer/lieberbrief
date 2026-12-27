#!/bin/sh
set -e

MODEL_PATH="${LOCAL_LLM_MODEL_PATH:-/opt/models/gemma-3-4b-it-Q4_K_M.gguf}"
FALLBACK_MODEL_PATH="/app/data/models/gemma-3-4b-it-Q4_K_M.gguf"
PROVIDER="${AI_PROVIDER:-auto}"
LLM_HOST="127.0.0.1"
LLM_PORT="${LOCAL_LLM_PORT:-8080}"
LLM_THREADS="${LOCAL_LLM_THREADS:-4}"
LLM_CTX="${LOCAL_LLM_CTX:-4096}"
LLAMA_BIN="/opt/llama/llama-server"

LLAMA_PID=""
NODE_PID=""

cleanup() {
  if [ -n "$NODE_PID" ] && kill -0 "$NODE_PID" 2>/dev/null; then
    kill -TERM "$NODE_PID" 2>/dev/null || true
    wait "$NODE_PID" 2>/dev/null || true
  fi
  if [ -n "$LLAMA_PID" ] && kill -0 "$LLAMA_PID" 2>/dev/null; then
    kill -TERM "$LLAMA_PID" 2>/dev/null || true
    wait "$LLAMA_PID" 2>/dev/null || true
  fi
}

trap cleanup TERM INT

if [ "$PROVIDER" != "gemini" ] && [ -x "$LLAMA_BIN" ]; then
  if [ ! -f "$MODEL_PATH" ] && [ -f "$FALLBACK_MODEL_PATH" ]; then
    MODEL_PATH="$FALLBACK_MODEL_PATH"
  fi

  if [ -f "$MODEL_PATH" ]; then
    echo "[llama-server] Starte lokales Gemma-Modell ($MODEL_PATH) auf ${LLM_HOST}:${LLM_PORT} (Threads=${LLM_THREADS}, CTX=${LLM_CTX})..."
    LD_LIBRARY_PATH="/opt/llama:${LD_LIBRARY_PATH:-}" "$LLAMA_BIN" \
      -m "$MODEL_PATH" \
      --host "$LLM_HOST" \
      --port "$LLM_PORT" \
      -c "$LLM_CTX" \
      -t "$LLM_THREADS" \
      --no-webui \
      > /tmp/llama-server.log 2>&1 &
    LLAMA_PID=$!
  else
    echo "[llama-server] Warnung: Kein GGUF-Modell unter $MODEL_PATH gefunden (Fallback auf Gemini API, falls konfiguriert)."
  fi
else
  echo "[llama-server] Übersprungen (AI_PROVIDER=$PROVIDER)."
fi

./node_modules/.bin/tsx server.ts &
NODE_PID=$!

wait "$NODE_PID"
EXIT_CODE=$?
cleanup
exit "$EXIT_CODE"
