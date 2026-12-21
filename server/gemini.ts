import { GoogleGenAI } from '@google/genai';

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
