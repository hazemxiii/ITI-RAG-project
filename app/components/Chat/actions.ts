"use server";

import { StructuredAIResponse } from "@/app/components/Chat/types";
import { chunkText, parseFile, retrieveRelevantChunks } from "@/app/utils/rag";
import { arabic, english, french } from "./system_prompts";

interface SendMessageParams {
  messages: { role: string; content: string }[];
  model: string;
  temp: boolean;
  language: string;
  isCorrectionMode: boolean;
  fileChunks?: string[];
  memory?: string;
  comparisonMode?: boolean;
}

export async function parseFileAction(
  formData: FormData,
): Promise<{ name: string; chunks: string[]; error?: string }> {
  try {
    const file = formData.get("file") as File;
    if (!file) throw new Error("No file uploaded");

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const text = await parseFile(buffer, file.name);
    const chunks = chunkText(text);

    return { name: file.name, chunks };
  } catch (error: any) {
    console.error("Error in parseFileAction:", error);
    return {
      name: "",
      chunks: [],
      error: error.message || "Failed to parse file",
    };
  }
}

export async function sendMessageAction({
  messages,
  model,
  temp,
  language,
  isCorrectionMode,
  fileChunks = [],
  memory = "",
  comparisonMode = false,
}: SendMessageParams): Promise<{
  structured?: StructuredAIResponse;
  text?: string;
  comparison?: {
    model1: { structured?: StructuredAIResponse; text?: string; modelName: string };
    model2: { structured?: StructuredAIResponse; text?: string; modelName: string };
  };
}> {
  const API_KEY = process.env.API_KEY;
  const API_BASE_URL = process.env.AI_BASE_URL;

  // Retrieve relevant chunks if documents are uploaded
  const userMessages = messages.filter((m) => m.role === "user");
  const lastUserMessage = userMessages[userMessages.length - 1]?.content || "";

  let contextText = "";
  if (fileChunks.length > 0 && lastUserMessage) {
    const documentChunks = fileChunks.map((chunk, idx) => ({
      fileName: "uploaded_doc",
      chunkIndex: idx,
      text: chunk,
    }));
    const relevant = retrieveRelevantChunks(lastUserMessage, documentChunks, 4);
    contextText = relevant.map((c) => c.text).join("\n\n---\n\n");
  }

  let systemPrompt = "";
  if (language === "ar") {
    systemPrompt = arabic(contextText, isCorrectionMode, memory);
  } else if (language === "en") {
    systemPrompt = english(contextText, isCorrectionMode, memory);
  } else if (language === "fr") {
    systemPrompt = french(contextText, isCorrectionMode, memory);
  } else {
    return { text: "Invalid language" };
  }

  async function callModel(modelId: string) {
    const res = await fetch(`${API_BASE_URL}/student/chat`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${API_KEY}`,
      },
      body: JSON.stringify({
        model_id: modelId,
        messages,
        system_prompt: systemPrompt,
      }),
      cache: "no-store",
    });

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

  if (comparisonMode) {
    // Get available models for comparison
    const models = [
      "deepseek.v3.2",
      "openai.gpt-oss-120b-1:0"
    ];
    
    const model1 = models[0];
    const model2 = models[1];

    const [result1, result2] = await Promise.all([
      callModel(model1),
      callModel(model2)
    ]);

    return {
      comparison: {
        model1: { ...result1, modelName: "DeepSeek" },
        model2: { ...result2, modelName: "Claude Opus" }
      }
    };
  }

  const result = await callModel(model);
  return result;
}
