"use client";

import { sendMessageAction } from "./components/Chat/actions";
import Chat from "./components/Chat/Chat";
import ChatInput from "./components/Chat/ChatInput";
import { ChatMessage } from "./components/Chat/types";
import Header from "./components/Header/Header";
import { useState } from "react";

export default function HomePage() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    // {
    //   id: "1",
    //   role: "user",
    //   text: "ضرب الله مثلاً قرية كانت آمنة مطمئنة",
    //   attachments: [],
    //   createdAt: new Date(),
    // },
    // {
    //   id: "2",
    //   role: "assistant",
    //   structured: {
    //     ضرب: {
    //       meaning: "To set forth",
    //       wordType: "Verb",
    //       root: "ض ر ب",
    //       grammaticalParsing: "Past tense verb",
    //     },
    //     الله: {
    //       meaning: "Allah",
    //       wordType: "Proper Noun",
    //       root: "-",
    //       grammaticalParsing: "Subject (فاعل)",
    //     },
    //   },
    //   createdAt: new Date(),
    // },
  ]);

  async function handleSend(text: string, files: File[]) {
    // optimistic user message
    const updatedMessages: ChatMessage[] = [
      ...messages,
      {
        id: crypto.randomUUID(),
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

    const response = await sendMessageAction({
      messages: updatedMessages.map((message) => ({
        role: message.role,
        content: message.text || "",
      })),
      files,
      model,
      temp: true,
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
    <>
      <Header models={models} selectedModel={model} onModelChange={setModel} />
      <Chat messages={messages} />
      <ChatInput onSend={handleSend} />
    </>
  );
}
