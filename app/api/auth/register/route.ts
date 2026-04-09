import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import { users, usersByPhone, usersByEmail, wallets } from '@/lib/db';

export async function POST(req: NextRequest) {
  const { name, phone, email, password, role } = await req.json();

  if (!name || !phone || !password || !role) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
  }

  if (usersByPhone.has(phone)) {
    return NextResponse.json({ error: 'Phone number already registered' }, { status: 409 });
  }
  if (email && usersByEmail.has(email.toLowerCase())) {
    return NextResponse.json({ error: 'Email already registered' }, { status: 409 });
  }

  const id = `${role}-${uuidv4().slice(0, 8)}`;
  const passwordHash = await bcrypt.hash(password, 10);

  const newUser = {
    id, name, phone, email: email || undefined,
    role, avatar: role === 'driver' ? '👨‍✈️' : '👤',
    rating: 5.0, isVerified: false,
    createdAt: new Date().toISOString(),
    passwordHash,
    ...(role === 'driver' ? {
      activeModes: ['keke'],
      isOnline: false,
      earnings: { daily: 0, weekly: 0, total: 0 },
      trips: 0,
      kycStatus: 'pending',
    } : {}),
  };

  users.set(id, newUser as any);
  usersByPhone.set(phone, id);
  if (email) usersByEmail.set(email.toLowerCase(), id);

  // Create wallet
  wallets.set(id, {
    userId: id, balance: role === 'rider' ? 5000 : 0,
    escrowHeld: 0, currency: 'NGN', transactions: [],
  });

  return NextResponse.json({ success: true, userId: id });
}
