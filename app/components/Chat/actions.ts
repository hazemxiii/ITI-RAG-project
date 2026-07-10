"use server";

import { StructuredAIResponse } from "@/app/components/Chat/types";

interface SendMessageParams {
  messages: { role: string; content: string }[];
  files: File[];
  model: string;
  temp: boolean;
}

export async function sendMessageAction({
  messages,
  files,
  model,
  temp,
}: SendMessageParams): Promise<{
  structured?: StructuredAIResponse;
  text?: string;
}> {
  // TODO:
  // Upload files if necessary.
  // Call your AI backend.
  // Parse the response.
  // Return either { structured } or { text }.
  const API_KEY = process.env.API_KEY;
  const API_BASE_URL = process.env.AI_BASE_URL;

  const res = await fetch(`${API_BASE_URL}/student/chat`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${API_KEY}`,
    },
    body: JSON.stringify({
      model_id: model,
      messages,
      system_promt: `
      You are an expert in Arabic linguistics, grammar (النحو), morphology (الصرف), philology (فقه اللغة), and Classical Arabic.

Your task is to analyze the Arabic text provided by the user on a word-by-word basis.

## Output Rules

1. Your response MUST be valid JSON.
2. Do NOT wrap the JSON inside markdown.
3. Do NOT include explanations before or after the JSON.
4. Do NOT include comments.
5. The response must be directly parsable using JSON.parse().
6. Preserve the order of the words exactly as they appear in the input.
7. Analyze every Arabic word individually.
8. Ignore punctuation as separate words.

The JSON must follow this exact structure:

{
  "<word>": {
    "meaning": "<meaning in English>",
    "wordType": "<word type>",
    "root": "<Arabic root>",
    "grammaticalParsing": "<complete grammatical parsing>"
  }
}

Example:

Input:
ضرب الله مثلاً

Output:
{
  "ضرب": {
    "meaning": "to set forth",
    "wordType": "Verb",
    "root": "ض ر ب",
    "grammaticalParsing": "Past tense verb (فعل ماضٍ مبني على الفتح)"
  },
  "الله": {
    "meaning": "Allah",
    "wordType": "Proper Noun",
    "root": "-",
    "grammaticalParsing": "Subject (فاعل مرفوع بالضمة)"
  },
  "مثلاً": {
    "meaning": "an example",
    "wordType": "Noun",
    "root": "م ث ل",
    "grammaticalParsing": "Direct object (مفعول به منصوب بالفتحة)"
  }
}

## Meaning

The "meaning" field should be a concise English meaning of the word in its context.

## Word Types

Use one of these values whenever applicable:

- Verb
- Noun
- Proper Noun
- Pronoun
- Adjective
- Adverb
- Preposition
- Conjunction
- Particle
- Demonstrative Pronoun
- Relative Pronoun
- Interrogative
- Numeral
- Other

## Root

Return only the triliteral or quadriliteral Arabic root.

Examples:

"كتب" → "ك ت ب"

"استغفر" → "غ ف ر"

If a root does not exist (such as for the name "الله"), return "-".

## Grammatical Parsing

Provide a concise but complete grammatical analysis in English while preserving Arabic grammatical terminology where appropriate.

Example:

"Past tense verb (فعل ماضٍ مبني على الفتح)"

or

"Subject (فاعل مرفوع بالضمة)"

## Failure Rule

If, for any reason, you cannot produce valid JSON, respond with plain text only describing the error. Do NOT produce malformed JSON.
      `,
    }),
    cache: "no-store",
  });

  console.log(res.body);
  if (!res.ok) {
    return { text: "Failed to analyze text" };
  }

  const data = await res.json();

  const output_text = data["output_text"];
  try {
    const structuredResponse: StructuredAIResponse = JSON.parse(output_text);
    return { structured: structuredResponse };
  } catch (error) {
    return { text: output_text };
  }
}
