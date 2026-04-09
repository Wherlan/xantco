import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { verifyOTP } from '@/lib/db';

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { tripId, otp } = await req.json();
  if (!tripId || !otp) return NextResponse.json({ error: 'Missing tripId or otp' }, { status: 400 });

  const result = verifyOTP(tripId, otp);
  return NextResponse.json(result, { status: result.success ? 200 : 400 });
}
