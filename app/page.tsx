"use client";

import { parseFileAction, sendMessageAction } from "./components/Chat/actions";
import Chat from "./components/Chat/Chat";
import ChatInput from "./components/Chat/ChatInput";
import ModelComparison from "./components/Chat/ModelComparison";
import { ChatMessage, UploadedDocument } from "./components/Chat/types";
import Header from "./components/Header/Header";
import { useState, Suspense, useEffect } from "react";
import { FileText, X } from "lucide-react";
import { useChatContext } from "./contexts/ChatContext";
import { useAuth } from "./contexts/AuthContext";
import { useRouter } from "next/navigation";

export default function HomePage() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [uploadedDocs, setUploadedDocs] = useState<UploadedDocument[]>([]);
  const [language, setLanguage] = useState("ar");
  const [isCorrectionMode, setIsCorrectionMode] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isTemp, setIsTemp] = useState(false);
  const [isComparisonMode, setIsComparisonMode] = useState(false);
  const [comparisonResult, setComparisonResult] = useState<any>(null);
  const [memory, setMemory] = useState("");
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    loadSettings();
  }, []);

  async function loadSettings() {
    try {
      const response = await fetch('/api/settings');
      const data = await response.json();
      if (data.settings) {
        setMemory(data.settings.memory || '');
      }
    } catch (error) {
      console.error('Error loading settings:', error);
    }
  }
  const { selectedChatId, setSelectedChatId, triggerRefresh } =
    useChatContext();

  useEffect(() => {
    if (selectedChatId) {
      loadChat(selectedChatId);
    } else {
      setMessages([]);
    }
  }, [selectedChatId]);

  async function loadChat(chatId: string) {
    try {
      setIsLoading(true);
      const response = await fetch(`/api/chats?id=${chatId}`);
      const data = await response.json();

      if (data.chat) {
        const formattedMessages: ChatMessage[] = data.chat.messages
          .map((msg: any) => {
            if (msg.role === "user" && msg.userMessage) {
              return {
                role: "user",
                id: msg.userMessage.id,
                text: msg.userMessage.text,
                attachments: msg.userMessage.attachments,
                createdAt: new Date(msg.userMessage.createdAt),
              };
            } else if (msg.role === "assistant" && msg.aiMessage) {
              return {
                role: "assistant",
                id: msg.aiMessage.id,
                structured: msg.aiMessage.structured,
                text: msg.aiMessage.text,
                createdAt: new Date(msg.aiMessage.createdAt),
              };
            }
            return null;
          })
          .filter(Boolean);

        setMessages(formattedMessages);
      }
    } catch (error) {
      console.error("Error loading chat:", error);
    } finally {
      setIsLoading(false);
    }
  }

  async function saveChat(messagesToSave: ChatMessage[]) {
    try {
      const response = await fetch("/api/chats", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ messages: messagesToSave }),
      });

      const data = await response.json();
      if (data.chat && data.chat._id) {
        setSelectedChatId(data.chat._id);
        triggerRefresh();
      }
    } catch (error) {
      console.error("Error saving chat:", error);
    }
  }

  async function handleSend(text: string, files: File[]) {
    // If starting a new chat, clear the selected chat ID
    if (!selectedChatId) {
      setSelectedChatId(null);
    }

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
      memory,
      comparisonMode: isComparisonMode,
    });

    // Handle comparison mode
    if (response.comparison) {
      setComparisonResult(response.comparison);
      setMessages(updatedMessages);
    } else {
      const finalMessages: ChatMessage[] = [
        ...updatedMessages,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          ...response,
          createdAt: new Date(),
        },
      ];
      setMessages(finalMessages);

      // Save the chat to database
      if (!isTemp) {
        await saveChat(finalMessages);
      }
    }
  }

  const models = [
    { id: "deepseek.v3.2", name: "DeepSeek" },
    { id: "openai.gpt-oss-120b-1:0", name: "Anthropic Claude Opus" },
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
          isTemp={isTemp}
          onTempChange={setIsTemp}
          isComparisonMode={isComparisonMode}
          onComparisonModeChange={setIsComparisonMode}
        />
      </Suspense>
      <Chat messages={messages} />

      {/* Model Comparison UI */}
      {comparisonResult && (
        <div className="mx-auto w-full max-w-5xl px-4 py-4">
          <ModelComparison
            comparison={comparisonResult}
            onSelect={(modelName, selectedData) => {
              const finalMessages: ChatMessage[] = [
                ...messages,
                {
                  id: crypto.randomUUID(),
                  role: "assistant",
                  ...(selectedData.structured ? { structured: selectedData.structured } : { text: selectedData.text }),
                  createdAt: new Date(),
                },
              ];
              setMessages(finalMessages);
              setComparisonResult(null);
              
              if (!isTemp) {
                saveChat(finalMessages);
              }
            }}
          />
        </div>
      )}


      {/* Active Documents Panel */}
      {uploadedDocs.length > 0 && (
        <div className="mx-auto w-full max-w-5xl px-4 py-2">
          <div className="flex flex-col gap-2 rounded-xl border border-border bg-card/60 backdrop-blur-md p-3 shadow-lg animate-in fade-in slide-in-from-bottom-2 duration-200">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                المستندات النشطة للبحث (RAG)
              </span>
              <button
                onClick={() => setUploadedDocs([])}
                className="text-xs text-red-400 hover:text-red-300 hover:underline transition-colors"
              >
                مسح الكل
              </button>
            </div>
            <div className="flex flex-wrap gap-2 mt-1">
              {uploadedDocs.map((doc, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-2 rounded-lg border border-border bg-surface px-3 py-1.5 text-sm transition-all hover:bg-card hover:shadow-md hover:border-primary/30"
                >
                  <FileText className="text-primary h-4 w-4 shrink-0" />
                  <span className="truncate max-w-[200px] font-medium text-white">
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
                    className="ml-1 rounded-full p-0.5 text-muted-foreground hover:bg-red-500/10 hover:text-red-400 transition-colors"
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
