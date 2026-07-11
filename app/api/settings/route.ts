import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/app/lib/mongoose';
import Settings from '@/app/models/Settings';

export async function GET(request: NextRequest) {
  try {
    await connectDB();
    
    let settings = await Settings.findOne();
    
    if (!settings) {
      settings = await Settings.create({ memory: '' });
    }
    
    return NextResponse.json({ settings });
  } catch (error) {
    console.error('Error fetching settings:', error);
    return NextResponse.json({ error: 'Failed to fetch settings' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectDB();
    
    const body = await request.json();
    const { memory } = body;
    
    let settings = await Settings.findOne();
    
    if (settings) {
      settings.memory = memory;
      await settings.save();
    } else {
      settings = await Settings.create({ memory: memory || '' });
    }
    
    return NextResponse.json({ settings });
  } catch (error) {
    console.error('Error saving settings:', error);
    return NextResponse.json({ error: 'Failed to save settings' }, { status: 500 });
  }
}
