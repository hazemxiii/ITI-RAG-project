import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/app/lib/mongoose';
import User from '@/app/models/User';
import bcrypt from 'bcrypt';
import { generateToken } from '@/app/lib/auth';

export async function POST(request: NextRequest) {
  try {
    await connectDB();
    
    const body = await request.json();
    const { email, password } = body;
    
    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required' }, { status: 400 });
    }

    const user = await User.findOne({ email });

    if (!user) {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    }

    const token = generateToken(user._id.toString());

    return NextResponse.json({ 
      user: { 
        id: user._id, 
        username: user.username, 
        email: user.email 
      }, 
      token 
    });
  } catch (error) {
    console.error('Error logging in user:', error);
    return NextResponse.json({ error: 'Failed to login' }, { status: 500 });
  }
}
