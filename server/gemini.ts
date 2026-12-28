import { GoogleGenAI } from '@google/genai';
import type { SpellcheckIssue, SpellcheckResult } from '../src/types.ts';
import {
  ensureLocalLlmReady,
  getLocalLlmBaseUrl,
  runSerializedLocalInference,
  touchLocalLlmUsage,
} from './localLlm.ts';

export interface PoemRequestInput {
  partnerName: string;
  mood: string;
  style: string;
  length: 'kurz' | 'mittel' | 'lang';
  memories: string;
  occasion: string;
}

export interface PoemResponse {
  title: string;
  poem: string;
}

type AiProviderMode = 'auto' | 'local' | 'gemini';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

function getAiProviderMode(): AiProviderMode {
  const raw = (process.env.AI_PROVIDER || 'auto').trim().toLowerCase();
  if (raw === 'local' || raw === 'gemini') return raw;
  return 'auto';
}

function extractJsonObject(rawText: string): string {
  const trimmed = rawText.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenced?.[1]) return fenced[1].trim();
  const start = trimmed.indexOf('{');
  const end = trimmed.lastIndexOf('}');
  if (start !== -1 && end > start) {
    return trimmed.slice(start, end + 1);
  }
  return trimmed;
}

async function callLocalGemmaJson(
  systemInstruction: string,
  userPrompt: string,
  maxTokens = 700,
  temperature = 0.75
): Promise<string> {
  return runSerializedLocalInference(async () => {
    await ensureLocalLlmReady();
    touchLocalLlmUsage();

    const url = `${getLocalLlmBaseUrl()}/v1/chat/completions`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 120_000);

    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'gemma-3-4b-it',
          messages: [
            { role: 'system', content: systemInstruction },
            { role: 'user', content: userPrompt },
          ],
          temperature,
          max_tokens: maxTokens,
          response_format: { type: 'json_object' },
        }),
        signal: controller.signal,
      });

      if (!res.ok) {
        throw new Error(`Lokales Gemma-Modell antwortete mit HTTP ${res.status}.`);
      }

      const data = (await res.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
      };
      const content = data.choices?.[0]?.message?.content?.trim();
      if (!content) {
        throw new Error('Das lokale Gemma-Modell hat keinen Text zurückgegeben.');
      }
      touchLocalLlmUsage();
      return content;
    } catch (err) {
      if ((err as { name?: string })?.name === 'AbortError') {
        throw new Error(
          'Das lokale Gemma-Modell hat zu lange gebraucht (Timeout nach 120 Sekunden).'
        );
      }
      throw err;
    } finally {
      clearTimeout(timer);
    }
  });
}

async function generatePoemWithGemini(
  systemInstruction: string,
  prompt: string
): Promise<string> {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error(
      'GEMINI_API_KEY ist auf dem Server nicht gesetzt. Bitte hinterlege den Schlüssel in den Umgebungsvariablen.'
    );
  }

  const interaction = await ai.interactions.create({
    model: 'gemini-helium',
    input: prompt,
    system_instruction: systemInstruction,
    generation_config: {
      thinking_level: 'low',
    },
    response_format: {
      type: 'text',
      mime_type: 'application/json',
      schema: {
        type: 'object',
        properties: {
          title: {
            type: 'string',
            description: 'Kurzer poetischer Titel für das Gedicht auf Deutsch.',
          },
          poem: {
            type: 'string',
            description:
              'Das fertige deutsche Liebesgedicht mit Zeilenumbrüchen zwischen Versen und Leerzeilen zwischen Strophen.',
          },
        },
        required: ['title', 'poem'],
      },
    },
    store: false,
  });

  const rawText = interaction.output_text?.trim();
  if (!rawText) {
    throw new Error('Die KI hat leider keinen Gedichttext zurückgegeben.');
  }
  return rawText;
}

export async function generateLovePoem(
  params: PoemRequestInput
): Promise<PoemResponse> {
  const lengthGuide =
    params.length === 'kurz'
      ? '1 bis 2 Strophen (ca. 6 bis 8 Zeilen)'
      : params.length === 'lang'
        ? '4 bis 5 Strophen (ca. 16 bis 20 Zeilen)'
        : '2 bis 3 Strophen (ca. 10 bis 14 Zeilen)';

  const systemInstruction =
    'Du bist eine feinfühlige deutschsprachige Lyrikerin für ein privates Liebesbrief-Atelier. ' +
    'Verfasse literarisch hochwertige, echte, persönliche Gedichte auf Deutsch — mal zärtlich-romantisch, mal leidenschaftlich-sinnlich und prickelnd, aber immer geschmackvoll, poetisch und ohne Kitsch-Floskeln. ' +
    'Gib ausschließlich ein gültiges JSON-Objekt mit "title" (kurzer poetischer Titel) und "poem" (das Gedicht mit Zeilenumbrüchen \\n) zurück.';

  const prompt = [
    `Schreibe ein persönliches deutsches Liebesgedicht für: ${params.partnerName || 'meinen Lieblingsmenschen'}.`,
    `Stimmung / Intensität: ${params.mood || 'Romantisch & zärtlich'}.`,
    `Versform: ${params.style || 'Sanft gereimt'}.`,
    `Umfang: ${lengthGuide}.`,
    params.occasion ? `Anlass: ${params.occasion}.` : '',
    params.memories
      ? `Persönliche Stichworte & Erinnerungen, die feinfühlig eingebaut werden sollen: ${params.memories}.`
      : '',
  ]
    .filter(Boolean)
    .join('\n');

  const mode = getAiProviderMode();
  let rawText: string;

  if (mode === 'local') {
    rawText = await callLocalGemmaJson(systemInstruction, prompt, 700, 0.78);
  } else if (mode === 'gemini') {
    rawText = await generatePoemWithGemini(systemInstruction, prompt);
  } else {
    // auto: prefer Gemini API when configured (0% NAS CPU), otherwise wake CPU-throttled local Gemma on demand
    if (process.env.GEMINI_API_KEY) {
      try {
        rawText = await generatePoemWithGemini(systemInstruction, prompt);
      } catch (geminiErr) {
        console.warn(
          '[ai] Gemini API nicht erreichbar, nutze lokales On-Demand-Gemma:',
          geminiErr instanceof Error ? geminiErr.message : geminiErr
        );
        rawText = await callLocalGemmaJson(systemInstruction, prompt, 700, 0.78);
      }
    } else {
      rawText = await callLocalGemmaJson(systemInstruction, prompt, 700, 0.78);
    }
  }

  try {
    const parsed = JSON.parse(extractJsonObject(rawText)) as {
      title?: string;
      poem?: string;
    };
    return {
      title: parsed.title?.trim() || 'Für dich',
      poem: parsed.poem?.trim() || rawText,
    };
  } catch {
    return {
      title: 'Für dich',
      poem: rawText,
    };
  }
}

async function spellcheckWithGemini(
  systemInstruction: string,
  prompt: string
): Promise<string> {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error(
      'GEMINI_API_KEY ist auf dem Server nicht gesetzt. Die KI-Rechtschreibprüfung benötigt einen hinterlegten GEMINI_API_KEY oder das lokale Gemma-Modell.'
    );
  }

  const interaction = await ai.interactions.create({
    model: 'gemini-helium',
    input: prompt,
    system_instruction: systemInstruction,
    generation_config: {
      thinking_level: 'low',
    },
    response_format: {
      type: 'text',
      mime_type: 'application/json',
      schema: {
        type: 'object',
        properties: {
          correctedTitle: { type: 'string' },
          correctedBody: { type: 'string' },
          correctedPoem: { type: 'string' },
          summary: {
            type: 'string',
            description:
              'Kurze deutsche Zusammenfassung (1 Satz), z. B. wie viele Korrekturen gefunden wurden.',
          },
          issues: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                field: { type: 'string', enum: ['title', 'body', 'poem'] },
                original: { type: 'string' },
                suggestion: { type: 'string' },
                reason: { type: 'string' },
              },
              required: ['field', 'original', 'suggestion', 'reason'],
            },
          },
        },
        required: ['correctedTitle', 'correctedBody', 'correctedPoem', 'summary', 'issues'],
      },
    },
    store: false,
  });

  const rawText = interaction.output_text?.trim();
  if (!rawText) {
    throw new Error('Die Rechtschreibprüfung hat keine Antwort geliefert.');
  }
  return rawText;
}

export async function checkLetterSpelling(params: {
  title: string;
  body: string;
  poem: string;
}): Promise<SpellcheckResult> {
  const systemInstruction =
    'Du bist ein präziser, einfühlsamer deutscher Korrekturleser für persönliche Briefe und Gedichte. ' +
    'Korrigiere nur echte Rechtschreib-, Grammatik-, Groß-/Kleinschreibungs- und Zeichensetzungsfehler, ohne den persönlichen Tonfall umzuschreiben. ' +
    'Wenn ein Feld leer ist, gib einen leeren String zurück. Wenn keine Fehler gefunden wurden, gib ein leeres issues-Array zurück. ' +
    'Gib ausschließlich ein JSON-Objekt mit den Feldern correctedTitle, correctedBody, correctedPoem, summary und issues (Array von { field, original, suggestion, reason }) zurück.';

  const prompt = [
    'Bitte prüfe den folgenden deutschen Brief auf Rechtschreibung, Tippfehler, Groß-/Kleinschreibung, Grammatik und Zeichensetzung.',
    'WICHTIG: Verändere NICHT den persönlichen Stil, keine Kosenamen, keine Emojis und keine Zeilenumbrüche — korrigiere ausschließlich echte Rechtschreib-, Grammatik- und Zeichensetzungsfehler.',
    '',
    `[TITEL]\n${params.title || ''}`,
    '',
    `[BRIEFTEXT]\n${params.body || ''}`,
    '',
    `[GEDICHT]\n${params.poem || ''}`,
  ].join('\n');

  const mode = getAiProviderMode();
  let rawText: string;

  if (mode === 'local') {
    rawText = await callLocalGemmaJson(systemInstruction, prompt, 1200, 0.2);
  } else if (mode === 'gemini') {
    rawText = await spellcheckWithGemini(systemInstruction, prompt);
  } else {
    if (process.env.GEMINI_API_KEY) {
      try {
        rawText = await spellcheckWithGemini(systemInstruction, prompt);
      } catch {
        rawText = await callLocalGemmaJson(systemInstruction, prompt, 1200, 0.2);
      }
    } else {
      rawText = await callLocalGemmaJson(systemInstruction, prompt, 1200, 0.2);
    }
  }

  const parsed = JSON.parse(extractJsonObject(rawText)) as Partial<SpellcheckResult>;
  const issues: SpellcheckIssue[] = Array.isArray(parsed.issues)
    ? parsed.issues
        .filter(
          (item) =>
            item &&
            typeof item.original === 'string' &&
            typeof item.suggestion === 'string'
        )
        .slice(0, 40)
        .map((item) => ({
          field:
            item.field === 'title' || item.field === 'poem' ? item.field : 'body',
          original: item.original.slice(0, 200),
          suggestion: item.suggestion.slice(0, 200),
          reason:
            typeof item.reason === 'string'
              ? item.reason.slice(0, 180)
              : 'Rechtschreibung',
        }))
    : [];

  return {
    correctedTitle:
      typeof parsed.correctedTitle === 'string' ? parsed.correctedTitle : params.title,
    correctedBody:
      typeof parsed.correctedBody === 'string' ? parsed.correctedBody : params.body,
    correctedPoem:
      typeof parsed.correctedPoem === 'string' ? parsed.correctedPoem : params.poem,
    issues,
    summary:
      typeof parsed.summary === 'string' && parsed.summary.trim()
        ? parsed.summary.trim()
        : issues.length === 0
          ? 'Keine Rechtschreibfehler gefunden – dein Brief liest sich wunderbar.'
          : `${issues.length} Korrekturvorschlag${issues.length === 1 ? '' : 'e'} gefunden.`,
  };
}
