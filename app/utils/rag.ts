import { PDFParse } from "pdf-parse";

// Define chunk interface
export interface DocumentChunk {
  fileName: string;
  chunkIndex: number;
  text: string;
}

/**
 * Normalizes text to lowercase, removes Arabic diacritics (Harakat),
 * and standardizes Arabic letters (Alif, Yeh, Teh Marbuta) for search matching.
 */
export function normalizeText(text: string): string {
  let normalized = text.toLowerCase();

  // Remove Arabic diacritics (Fatha, Damma, Kasra, Sukun, Tanween, Shadda, etc.)
  normalized = normalized.replace(/[\u064B-\u0652]/g, "");

  // Standardize Arabic letters
  normalized = normalized.replace(/[أإآ]/g, "ا");
  normalized = normalized.replace(/ة/g, "ه");
  normalized = normalized.replace(/[ى]/g, "ي");

  // Replace non-word/non-space characters with space
  normalized = normalized.replace(/[^\p{L}\p{N}\s]/gu, " ");

  // Collapse duplicate whitespace
  normalized = normalized.replace(/\s+/g, " ").trim();

  return normalized;
}

/**
 * Splits document text into overlapping segments (chunks).
 */
export function chunkText(
  text: string,
  chunkSize = 600,
  overlap = 150,
): string[] {
  const chunks: string[] = [];
  let startIndex = 0;

  // If the text is empty or very short, return it as a single chunk
  if (!text || text.length <= chunkSize) {
    return text ? [text.trim()] : [];
  }

  while (startIndex < text.length) {
    const chunk = text.slice(startIndex, startIndex + chunkSize).trim();
    if (chunk) {
      chunks.push(chunk);
    }
    startIndex += chunkSize - overlap;

    // Safety check to avoid infinite loops if parameters are invalid
    if (chunkSize <= overlap) break;
  }

  return chunks;
}

/**
 * Performs TF-IDF/BM25-like search over the chunks and returns the top K.
 */
export function retrieveRelevantChunks(
  query: string,
  chunks: DocumentChunk[],
  topK = 4,
): DocumentChunk[] {
  if (chunks.length === 0 || !query.trim()) return [];

  const normalizedQuery = normalizeText(query);
  const queryTerms = normalizedQuery.split(" ").filter((t) => t.length > 0);
  if (queryTerms.length === 0) return [];

  // N: total number of chunks
  const N = chunks.length;

  // Document Frequency (DF) map
  const dfMap: Record<string, number> = {};

  // Tokenize and calculate term frequency (TF) for each chunk
  const chunkTermsInfo = chunks.map((chunk) => {
    const normText = normalizeText(chunk.text);
    const terms = normText.split(" ").filter((t) => t.length > 0);
    const tfMap: Record<string, number> = {};

    terms.forEach((term) => {
      tfMap[term] = (tfMap[term] || 0) + 1;
    });

    // Update Document Frequencies
    Object.keys(tfMap).forEach((term) => {
      dfMap[term] = (dfMap[term] || 0) + 1;
    });

    return {
      chunk,
      tfMap,
      docLength: terms.length,
    };
  });

  // Score chunks
  const scoredChunks = chunkTermsInfo.map(({ chunk, tfMap }) => {
    let score = 0;

    queryTerms.forEach((term) => {
      const tf = tfMap[term] || 0;
      if (tf > 0) {
        // BM25-like inverse document frequency (IDF)
        const df = dfMap[term] || 1;
        const idf = Math.log(1 + (N - df + 0.5) / (df + 0.5));

        // Simple TF-IDF score
        score += tf * idf;
      }
    });

    return { chunk, score };
  });

  // Filter out chunks with 0 score, sort descending, and take top K
  return scoredChunks
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, topK)
    .map((item) => item.chunk);
}

/**
 * Extracts raw text from document buffer (either PDF or Plain Text).
 */
export async function parseFile(
  buffer: Buffer,
  fileName: string,
): Promise<string> {
  if (fileName.toLowerCase().endsWith(".pdf")) {
    const parser = new PDFParse({ data: new Uint8Array(buffer) });
    const result = await parser.getText();
    await parser.destroy();
    return result.text || "";
  } else {
    // Default to UTF-8 text file parsing
    return buffer.toString("utf-8");
  }
}
