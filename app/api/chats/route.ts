import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/app/lib/mongoose';
import Chat from '@/app/models/Chat';

export async function GET(request: NextRequest) {
  try {
    await connectDB();
    
    const { searchParams } = new URL(request.url);
    const chatId = searchParams.get('id');
    
    if (chatId) {
      const chat = await Chat.findById(chatId);
      if (!chat) {
        return NextResponse.json({ error: 'Chat not found' }, { status: 404 });
      }
      return NextResponse.json({ chat });
    }
    
    const chats = await Chat.find().sort({ createdAt: -1 });
    
    return NextResponse.json({ chats });
  } catch (error) {
    console.error('Error fetching chats:', error);
    return NextResponse.json({ error: 'Failed to fetch chats' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectDB();
    
    const body = await request.json();
    const { messages, memory } = body;
    
    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json({ error: 'Invalid messages data' }, { status: 400 });
    }

    const formattedMessages = messages.map((msg: any) => ({
      role: msg.role,
      userMessage: msg.role === 'user' ? {
        id: msg.id,
        text: msg.text,
        attachments: msg.attachments,
        createdAt: msg.createdAt,
      } : undefined,
      aiMessage: msg.role === 'assistant' ? {
        id: msg.id,
        structured: msg.structured,
        text: msg.text,
        createdAt: msg.createdAt,
      } : undefined,
    }));

    const chat = await Chat.create({
      messages: formattedMessages,
      memory: memory || '',
    });

    return NextResponse.json({ chat });
  } catch (error) {
    console.error('Error saving chat:', error);
    return NextResponse.json({ error: 'Failed to save chat' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    await connectDB();
    
    const { searchParams } = new URL(request.url);
    const chatId = searchParams.get('id');
    
    if (!chatId) {
      return NextResponse.json({ error: 'Chat ID is required' }, { status: 400 });
    }
    
    const chat = await Chat.findByIdAndDelete(chatId);
    
    if (!chat) {
      return NextResponse.json({ error: 'Chat not found' }, { status: 404 });
    }
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting chat:', error);
    return NextResponse.json({ error: 'Failed to delete chat' }, { status: 500 });
  }
}
