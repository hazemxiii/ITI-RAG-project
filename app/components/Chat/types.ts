export interface MessageAttachment {
  id: string;
  name: string;
  size: number;
  type: string;
  url: string;
}

export interface UserMessageData {
  id: string;
  text?: string;
  attachments?: MessageAttachment[];
  createdAt?: Date;
}

export interface WordAnalysis {
  meaning: string;
  wordType: string;
  root: string;
  grammaticalParsing: string;
}

export interface AIMessageData {
  id: string;

  /**
   * If the AI returned valid JSON.
   */
  structured?: StructuredAIResponse;

  /**
   * Used when the AI returns plain text
   * or an error occurs while parsing.
   */
  text?: string;

  createdAt?: Date;
}

export interface MessageAttachment {
  id: string;
  name: string;
  size: number;
  type: string;
  url: string;
}

export interface UserMessageData {
  id: string;
  text?: string;
  attachments?: MessageAttachment[];
  createdAt?: Date;
}

export interface WordAnalysis {
  meaning: string;
  wordType: string;
  root: string;
  grammaticalParsing: string;
  correction: string;
  reason: string;
}

export type StructuredAIResponse = Record<string, WordAnalysis>;

export interface AIMessageData {
  id: string;
  structured?: StructuredAIResponse;
  text?: string;
  createdAt?: Date;
}

export type ChatMessage =
  | ({
      role: "user";
    } & UserMessageData)
  | ({
      role: "assistant";
    } & AIMessageData);

export interface UploadedDocument {
  name: string;
  chunks: string[];
}
