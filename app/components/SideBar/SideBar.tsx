"use client";

import { BookOpen, HelpCircle, Plus, Shield } from "lucide-react";
import SidebarItem from "./SidebarItem";
import { Chat } from "./types";
import { useState, useEffect } from "react";
import { useChatContext } from "../../contexts/ChatContext";

interface SidebarProps {
  onChatSelect: (chatId: string | null) => void;
  selectedChatId: string | null;
}

export default function Sidebar({ onChatSelect, selectedChatId }: SidebarProps) {
  const [chats, setChats] = useState<Chat[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { refreshTrigger } = useChatContext();

  useEffect(() => {
    loadChats();
  }, [refreshTrigger]);

  async function loadChats() {
    try {
      setIsLoading(true);
      const response = await fetch('/api/chats');
      const data = await response.json();
      
      if (data.chats) {
        const formattedChats = data.chats.map((chat: any) => ({
          _id: chat._id,
          messages: chat.messages,
          createdAt: chat.createdAt,
          updatedAt: chat.updatedAt,
          title: generateChatTitle(chat.messages),
          active: chat._id === selectedChatId,
        }));
        setChats(formattedChats);
      }
    } catch (error) {
      console.error('Error loading chats:', error);
    } finally {
      setIsLoading(false);
    }
  }

  function generateChatTitle(messages: any[]): string {
    const firstUserMessage = messages.find((m: any) => m.role === 'user');
    if (firstUserMessage && firstUserMessage.userMessage?.text) {
      const text = firstUserMessage.userMessage.text;
      return text.length > 30 ? text.substring(0, 30) + '...' : text;
    }
    return 'محادثة جديدة';
  }

  function handleNewChat() {
    onChatSelect(null);
  }

  function handleChatSelect(chatId: string) {
    onChatSelect(chatId);
    setChats(prev => prev.map(chat => ({
      ...chat,
      active: chat._id === chatId,
    })));
  }

  async function handleDeleteChat(chatId: string) {
    try {
      const response = await fetch(`/api/chats?id=${chatId}`, {
        method: 'DELETE',
      });
      
      if (response.ok) {
        setChats(prev => prev.filter(chat => chat._id !== chatId));
        if (selectedChatId === chatId) {
          onChatSelect(null);
        }
      }
    } catch (error) {
      console.error('Error deleting chat:', error);
    }
  }

  return (
    <aside className="flex h-screen w-72 flex-col border-r border-border bg-surface p-4">
      {/* Logo */}
      <div className="mb-8 flex items-center gap-3 px-2">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-secondary text-white shadow-lg shadow-primary/20">
          <BookOpen size={20} />
        </div>

        <div>
          <h1 className="font-bold text-white">Lisan AI</h1>
          <p className="text-xs text-muted-foreground">
            Arabic Philology Suite
          </p>
        </div>
      </div>

      {/* New Chat */}
      <button 
        onClick={handleNewChat}
        className="mb-6 flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-primary to-secondary px-4 py-3 text-white font-medium transition-all hover:shadow-lg hover:shadow-primary/25 hover:scale-[1.02]"
      >
        <Plus size={18} />
        <span>محادثة جديدة</span>
      </button>

      {/* Chats */}
      <div className="flex-1 overflow-y-auto">
        <p className="mb-2 px-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          سجل المحادثات
        </p>

        {isLoading ? (
          <div className="px-2 text-sm text-muted-foreground">جاري التحميل...</div>
        ) : (
          <div className="space-y-1">
            {chats.map((chat) => (
              <SidebarItem 
                key={chat._id} 
                chat={chat} 
                onClick={() => handleChatSelect(chat._id)}
                onDelete={handleDeleteChat}
              />
            ))}
            {chats.length === 0 && (
              <div className="px-2 text-sm text-muted-foreground">لا توجد محادثات</div>
            )}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="mt-4 border-t border-border pt-4">
        <button className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-colors hover:bg-card hover:text-white">
          <HelpCircle size={18} />
          <span>المساعدة</span>
        </button>

        <button className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-colors hover:bg-card hover:text-white">
          <Shield size={18} />
          <span>الخصوصية</span>
        </button>

        <div className="mt-4 rounded-xl bg-gradient-to-br from-primary/20 to-secondary/20 border border-primary/30 p-4">
          <p className="text-xs text-primary font-medium">PRO PLAN</p>
          <h3 className="mt-1 font-semibold text-white">Upgrade to Pro</h3>

          <button className="mt-3 rounded-md bg-primary px-3 py-1.5 text-sm text-white hover:bg-primary-hover transition-colors">
            Learn More
          </button>
        </div>
      </div>
    </aside>
  );
}
