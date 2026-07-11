"use client";

import { createContext, useContext, useState, ReactNode } from 'react';

interface ChatContextType {
  selectedChatId: string | null;
  setSelectedChatId: (chatId: string | null) => void;
  refreshTrigger: number;
  triggerRefresh: () => void;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

export function ChatProvider({ children }: { children: ReactNode }) {
  const [selectedChatId, setSelectedChatId] = useState<string | null>(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const triggerRefresh = () => {
    setRefreshTrigger(prev => prev + 1);
  };

  return (
    <ChatContext.Provider value={{ selectedChatId, setSelectedChatId, refreshTrigger, triggerRefresh }}>
      {children}
    </ChatContext.Provider>
  );
}

export function useChatContext() {
  const context = useContext(ChatContext);
  if (context === undefined) {
    throw new Error('useChatContext must be used within a ChatProvider');
  }
  return context;
}
