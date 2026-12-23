import { GoogleGenAI } from '@google/genai';
import type { SpellcheckIssue, SpellcheckResult } from '../src/types.ts';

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

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

export async function generateLovePoem(
  params: PoemRequestInput
): Promise<PoemResponse> {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error(
      'GEMINI_API_KEY ist auf dem Server nicht gesetzt. Bitte hinterlege den Schlüssel in den Umgebungsvariablen.'
    );
  }

  const lengthGuide =
    params.length === 'kurz'
      ? '1 bis 2 Strophen (ca. 6 bis 8 Zeilen)'
      : params.length === 'lang'
        ? '4 bis 5 Strophen (ca. 16 bis 20 Zeilen)'
        : '2 bis 3 Strophen (ca. 10 bis 14 Zeilen)';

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

  const interaction = await ai.interactions.create({
    model: 'gemini-helium',
    input: prompt,
    system_instruction:
      'Du bist eine feinfühlige deutschsprachige Lyrikerin für ein privates Liebesbrief-Atelier. ' +
      'Verfasse literarisch hochwertige, echte, persönliche Gedichte auf Deutsch — mal zärtlich-romantisch, mal leidenschaftlich-sinnlich und prickelnd, aber immer geschmackvoll, poetisch und ohne Kitsch-Floskeln. ' +
      'Gib ausschließlich ein JSON-Objekt mit "title" (kurzer poetischer Titel) und "poem" (das Gedicht mit Zeilenumbrüchen \\n) zurück.',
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

  try {
    const parsed = JSON.parse(rawText) as { title?: string; poem?: string };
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

export async function checkLetterSpelling(params: {
  title: string;
  body: string;
  poem: string;
}): Promise<SpellcheckResult> {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error(
      'GEMINI_API_KEY ist auf dem Server nicht gesetzt. Die KI-Rechtschreibprüfung benötigt einen hinterlegten GEMINI_API_KEY (die Browser-Rechtschreibprüfung ist im Textfeld aber weiterhin aktiv).'
    );
  }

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

  const interaction = await ai.interactions.create({
    model: 'gemini-helium',
    input: prompt,
    system_instruction:
      'Du bist ein präziser, einfühlsamer deutscher Korrekturleser für persönliche Briefe und Gedichte. ' +
      'Korrigiere nur echte Rechtschreib-, Grammatik-, Groß-/Kleinschreibungs- und Zeichensetzungsfehler, ohne den persönlichen Tonfall umzuschreiben. ' +
      'Wenn ein Feld leer ist, gib einen leeren String zurück. Wenn keine Fehler gefunden wurden, gib ein leeres issues-Array zurück.',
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
            description: 'Kurze deutsche Zusammenfassung (1 Satz), z. B. wie viele Korrekturen gefunden wurden.',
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

  const parsed = JSON.parse(rawText) as Partial<SpellcheckResult>;
  const issues: SpellcheckIssue[] = Array.isArray(parsed.issues)
    ? parsed.issues
        .filter((item) => item && typeof item.original === 'string' && typeof item.suggestion === 'string')
        .slice(0, 40)
        .map((item) => ({
          field:
            item.field === 'title' || item.field === 'poem' ? item.field : 'body',
          original: item.original.slice(0, 200),
          suggestion: item.suggestion.slice(0, 200),
          reason: typeof item.reason === 'string' ? item.reason.slice(0, 180) : 'Rechtschreibung',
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
