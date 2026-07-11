"use server";
import { Chat } from "./types";

export async function getChats(): Promise<Chat[]> {
  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/api/chats`, {
      cache: 'no-store',
    });
    const data = await response.json();
    
    if (data.chats) {
      return data.chats.map((chat: any) => ({
        _id: chat._id,
        messages: chat.messages,
        createdAt: chat.createdAt,
        updatedAt: chat.updatedAt,
        title: generateChatTitle(chat.messages),
      }));
    }
    
    return [];
  } catch (error) {
    console.error('Error fetching chats:', error);
    return [];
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
