import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { wallets, topUpWallet } from '@/lib/db';

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const userId = (session.user as any).id;
  const wallet = wallets.get(userId);
  if (!wallet) return NextResponse.json({ error: 'Wallet not found' }, { status: 404 });
  return NextResponse.json({ wallet });
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const userId = (session.user as any).id;
  const { action, amount } = await req.json();

  if (action === 'topup') {
    if (!amount || amount < 100) return NextResponse.json({ error: 'Minimum top-up is ₦100' }, { status: 400 });
    if (amount > 500000) return NextResponse.json({ error: 'Maximum top-up is ₦500,000' }, { status: 400 });
    topUpWallet(userId, amount);
    const wallet = wallets.get(userId);
    return NextResponse.json({ success: true, wallet });
  }

  if (action === 'withdraw') {
    const wallet = wallets.get(userId);
    if (!wallet) return NextResponse.json({ error: 'Wallet not found' }, { status: 404 });
    if (amount > wallet.balance) return NextResponse.json({ error: 'Insufficient balance' }, { status: 400 });
    wallet.balance -= amount;
    wallet.transactions.unshift({
      id: crypto.randomUUID(), userId, type: 'withdrawal',
      amount: -amount, description: 'Withdrawal to bank account',
      status: 'success', ref: `XT-W${Math.floor(Math.random() * 9000 + 1000)}`,
      createdAt: new Date().toISOString(),
    });
    return NextResponse.json({ success: true, wallet });
  }

  return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
}
