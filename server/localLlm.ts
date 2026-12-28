import { spawn, type ChildProcess } from 'child_process';
import fs from 'fs';
import os from 'os';
import type { LocalLlmStatusInfo } from '../src/types.ts';

const LLAMA_BIN = '/opt/llama/llama-server';

let llamaProc: ChildProcess | null = null;
let startPromise: Promise<void> | null = null;
let idleTimer: ReturnType<typeof setTimeout> | null = null;
let lastUsedAt: string | null = null;
let lastError: string | null = null;

function getLocalLlmPort(): number {
  const port = Number(process.env.LOCAL_LLM_PORT || '8080');
  return Number.isFinite(port) && port > 0 && port < 65536 ? port : 8080;
}

export function getLocalLlmBaseUrl(): string {
  const explicit = process.env.LOCAL_LLM_URL?.trim();
  if (explicit) return explicit.replace(/\/+$/, '');
  return `http://127.0.0.1:${getLocalLlmPort()}`;
}

export function getConfiguredThreads(): number {
  const cpuCount = Math.max(1, os.cpus()?.length || 2);
  const safeDefault = Math.max(1, Math.min(2, Math.floor(cpuCount / 2) || 1));
  const raw = Number(process.env.LOCAL_LLM_THREADS || '');
  if (!Number.isFinite(raw) || raw < 1) return safeDefault;
  // Cap to at most cpuCount - 1 (when >1 core) so NAS OS & MariaDB stay responsive
  const maxSafe = cpuCount > 1 ? Math.max(1, cpuCount - 1) : 1;
  return Math.min(Math.floor(raw), maxSafe);
}

export function getIdleTimeoutSec(): number {
  const raw = Number(process.env.LOCAL_LLM_IDLE_TIMEOUT_SEC || '300');
  if (!Number.isFinite(raw) || raw < 30) return 300;
  return Math.min(3600, Math.floor(raw));
}

function getConfiguredCtx(): number {
  const raw = Number(process.env.LOCAL_LLM_CTX || '2048');
  if (!Number.isFinite(raw) || raw < 512) return 2048;
  return Math.min(8192, Math.floor(raw));
}

function resolveModelPath(): string | null {
  const candidates = [
    '/app/data/models/gemma-3-4b-it-Q4_K_M.gguf',
    process.env.LOCAL_LLM_MODEL_PATH?.trim() || '',
    '/opt/models/gemma-3-4b-it-Q4_K_M.gguf',
  ].filter(Boolean);

  for (const p of candidates) {
    try {
      if (fs.existsSync(p) && fs.statSync(p).isFile()) {
        return p;
      }
    } catch {
      // ignore
    }
  }
  return null;
}

async function pingHealth(baseUrl: string): Promise<boolean> {
  const controller = new AbortController();
  const t = setTimeout(() => controller.abort(), 1500);
  try {
    const res = await fetch(`${baseUrl}/health`, { signal: controller.signal });
    return res.ok;
  } catch {
    return false;
  } finally {
    clearTimeout(t);
  }
}

function resetIdleTimer(): void {
  if (idleTimer) {
    clearTimeout(idleTimer);
    idleTimer = null;
  }
  const timeoutMs = getIdleTimeoutSec() * 1000;
  idleTimer = setTimeout(() => {
    if (llamaProc) {
      console.log(
        `[local-llm] Keine KI-Anfrage seit ${getIdleTimeoutSec()}s – schalte llama-server schlafen (0% CPU/RAM).`
      );
      stopLocalLlm();
    }
  }, timeoutMs);
  if (typeof idleTimer.unref === 'function') {
    idleTimer.unref();
  }
}

export function touchLocalLlmUsage(): void {
  lastUsedAt = new Date().toISOString();
  if (llamaProc) {
    resetIdleTimer();
  }
}

export function stopLocalLlm(): void {
  if (idleTimer) {
    clearTimeout(idleTimer);
    idleTimer = null;
  }
  const proc = llamaProc;
  llamaProc = null;
  startPromise = null;
  if (!proc) return;
  try {
    proc.kill('SIGTERM');
    const forceTimer = setTimeout(() => {
      try {
        if (!proc.killed) proc.kill('SIGKILL');
      } catch {
        // ignore
      }
    }, 5000);
    if (typeof forceTimer.unref === 'function') {
      forceTimer.unref();
    }
  } catch {
    // ignore
  }
}

export function getLocalLlmStatus(): LocalLlmStatusInfo {
  const mode = (process.env.AI_PROVIDER || 'auto').trim().toLowerCase();
  const providerMode =
    mode === 'local' || mode === 'gemini' ? mode : 'auto';
  const modelPath = resolveModelPath();
  const hasBinary = fs.existsSync(LLAMA_BIN);

  let state: LocalLlmStatusInfo['state'] = 'unavailable';
  if (startPromise) {
    state = 'starting';
  } else if (llamaProc && !llamaProc.killed) {
    state = 'running';
  } else if (hasBinary && modelPath) {
    state = 'sleeping';
  }

  return {
    state,
    providerMode,
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()),
    threads: getConfiguredThreads(),
    idleTimeoutSec: getIdleTimeoutSec(),
    lastUsedAt,
    lastError,
  };
}

export async function ensureLocalLlmReady(): Promise<void> {
  const baseUrl = getLocalLlmBaseUrl();

  // If already running (either managed by us or external), just refresh idle timer
  if (await pingHealth(baseUrl)) {
    touchLocalLlmUsage();
    return;
  }

  if (startPromise) {
    await startPromise;
    touchLocalLlmUsage();
    return;
  }

  if (!fs.existsSync(LLAMA_BIN)) {
    throw new Error(
      'Lokales KI-Modell (llama-server) ist auf diesem System nicht installiert.'
    );
  }
  const modelPath = resolveModelPath();
  if (!modelPath) {
    throw new Error(
      'Kein GGUF-Modell unter /app/data/models oder /opt/models gefunden.'
    );
  }

  const threads = getConfiguredThreads();
  const ctx = getConfiguredCtx();
  const port = getLocalLlmPort();

  startPromise = (async () => {
    lastError = null;
    console.log(
      `[local-llm] Starte Gemma on-demand (nice +15, Threads=${threads}, CTX=${ctx}, Poll=0, Auto-Sleep=${getIdleTimeoutSec()}s)...`
    );

    const llamaArgs = [
      '-m',
      modelPath,
      '--host',
      '127.0.0.1',
      '--port',
      String(port),
      '-c',
      String(ctx),
      '-t',
      String(threads),
      '-tb',
      String(threads),
      '-b',
      '128',
      '-ub',
      '64',
      '-np',
      '1',
      '--poll',
      '0',
      '--no-webui',
    ];

    const useNice = fs.existsSync('/usr/bin/nice');
    const cmd = useNice ? '/usr/bin/nice' : LLAMA_BIN;
    const args = useNice ? ['-n', '15', LLAMA_BIN, ...llamaArgs] : llamaArgs;

    const child = spawn(cmd, args, {
      env: {
        ...process.env,
        LD_LIBRARY_PATH: `/opt/llama:${process.env.LD_LIBRARY_PATH || ''}`,
        OMP_NUM_THREADS: String(threads),
      },
      stdio: ['ignore', 'ignore', 'pipe'],
    });

    let stderrTail = '';
    child.stderr?.on('data', (chunk: Buffer) => {
      stderrTail = (stderrTail + chunk.toString('utf8')).slice(-600);
    });

    child.on('exit', (code, signal) => {
      if (llamaProc === child) {
        llamaProc = null;
      }
      if (code && code !== 0 && signal !== 'SIGTERM') {
        lastError = `llama-server beendet (Code ${code})`;
        console.warn('[local-llm] Beendet:', code, stderrTail.trim());
      }
    });

    llamaProc = child;

    const deadline = Date.now() + 60_000;
    while (Date.now() < deadline) {
      if (!llamaProc || llamaProc.killed || llamaProc.exitCode !== null) {
        throw new Error(
          `Lokales Gemma-Modell konnte nicht gestartet werden (${stderrTail.trim().slice(-180) || 'Prozess beendet'}).`
        );
      }
      if (await pingHealth(baseUrl)) {
        touchLocalLlmUsage();
        return;
      }
      await new Promise((r) => setTimeout(r, 500));
    }

    stopLocalLlm();
    throw new Error(
      'Zeitüberschreitung beim Aufwecken des lokalen Gemma-Modells (60 Sekunden).'
    );
  })();

  try {
    await startPromise;
  } catch (err) {
    lastError = err instanceof Error ? err.message : 'Start fehlgeschlagen';
    throw err;
  } finally {
    startPromise = null;
  }
}

// Serialize local CPU inference calls so two requests never double CPU usage
let localQueue: Promise<unknown> = Promise.resolve();

export function runSerializedLocalInference<T>(task: () => Promise<T>): Promise<T> {
  const next = localQueue.then(task, task);
  localQueue = next.catch(() => {});
  return next;
}

process.once('SIGTERM', () => stopLocalLlm());
process.once('SIGINT', () => stopLocalLlm());
