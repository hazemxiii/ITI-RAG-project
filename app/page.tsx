"use client";

import { parseFileAction, sendMessageAction } from "./components/Chat/actions";
import Chat from "./components/Chat/Chat";
import ChatInput from "./components/Chat/ChatInput";
import { ChatMessage, UploadedDocument } from "./components/Chat/types";
import Header from "./components/Header/Header";
import { useState, Suspense } from "react";
import { FileText, X } from "lucide-react";

export default function HomePage() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [uploadedDocs, setUploadedDocs] = useState<UploadedDocument[]>([]);
  const [language, setLanguage] = useState("ar");
  const [isCorrectionMode, setIsCorrectionMode] = useState(false);

  async function handleSend(text: string, files: File[]) {
    // 1. Optimistic user message
    const userMessageId = crypto.randomUUID();
    const updatedMessages: ChatMessage[] = [
      ...messages,
      {
        id: userMessageId,
        role: "user",
        text,
        attachments: files.map((file) => ({
          id: crypto.randomUUID(),
          name: file.name,
          size: file.size,
          type: file.type,
          url: URL.createObjectURL(file),
        })),
        createdAt: new Date(),
      },
    ];
    setMessages(updatedMessages);

    // 2. Parse any newly uploaded files
    const newDocs: UploadedDocument[] = [];
    if (files.length > 0) {
      for (const file of files) {
        console.log("file", file);
        const nameLower = file.name.toLowerCase();
        if (nameLower.endsWith(".pdf") || nameLower.endsWith(".txt")) {
          try {
            const formData = new FormData();
            formData.append("file", file);
            const result = await parseFileAction(formData);
            console.log("result", result);
            if (result && !result.error && result.chunks.length > 0) {
              newDocs.push({
                name: result.name,
                chunks: result.chunks,
              });
            }
          } catch (err) {
            console.error("Error parsing file:", file.name, err);
          }
        }
      }

      if (newDocs.length > 0) {
        setUploadedDocs((prev) => [...prev, ...newDocs]);
      }
    }

    console.log("newDocs", newDocs);

    // 3. Combine chunks for the LLM context query
    const combinedChunks = [
      ...uploadedDocs.flatMap((d) => d.chunks),
      ...newDocs.flatMap((d) => d.chunks),
    ];

    console.log("combinedChunks", combinedChunks);

    // 4. Send the query to the model
    const response = await sendMessageAction({
      messages: updatedMessages.map((message) => ({
        role: message.role,
        content: message.text || "",
      })),
      model,
      temp: true,
      language,
      isCorrectionMode,
      fileChunks: combinedChunks,
    });

    setMessages((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        role: "assistant",
        ...response,
        createdAt: new Date(),
      },
    ]);
  }

  const models = [
    { id: "deepseek.v3.2", name: "DeepSeek" },
    { id: "anthropic.claude-opus-4-7", name: "Anthropic Claude Opus" },
  ];

  const [model, setModel] = useState(models[0].id);

  return (
    <div className="flex h-full flex-col">
      <Suspense fallback={<div className="h-16 border-b bg-background" />}>
        <Header
          models={models}
          selectedModel={model}
          onModelChange={setModel}
          language={language}
          onLanguageChange={setLanguage}
        />
      </Suspense>
      <Chat messages={messages} />

      {/* Active Documents Panel */}
      {uploadedDocs.length > 0 && (
        <div className="mx-auto w-full max-w-5xl px-4 py-2">
          <div className="flex flex-col gap-2 rounded-xl border border-border bg-background/60 backdrop-blur-md p-3 shadow-sm animate-in fade-in slide-in-from-bottom-2 duration-200">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                المستندات النشطة للبحث (RAG)
              </span>
              <button
                onClick={() => setUploadedDocs([])}
                className="text-xs text-destructive hover:underline"
              >
                مسح الكل
              </button>
            </div>
            <div className="flex flex-wrap gap-2 mt-1">
              {uploadedDocs.map((doc, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-2 rounded-lg border bg-card/50 px-3 py-1.5 text-sm transition-all hover:bg-card hover:shadow-sm"
                >
                  <FileText className="text-primary h-4 w-4 shrink-0" />
                  <span className="truncate max-w-[200px] font-medium text-foreground">
                    {doc.name}
                  </span>
                  <span className="text-xs text-muted-foreground shrink-0">
                    ({doc.chunks.length} مقطع)
                  </span>
                  <button
                    onClick={() => {
                      setUploadedDocs((prev) =>
                        prev.filter((_, i) => i !== idx),
                      );
                    }}
                    className="ml-1 rounded-full p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                  >
                    <X size={14} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <ChatInput
        onSend={handleSend}
        isCorrectionMode={isCorrectionMode}
        setIsCorrectionMode={setIsCorrectionMode}
      />
    </div>
  );
}
