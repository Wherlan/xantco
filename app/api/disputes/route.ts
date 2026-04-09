import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { disputes } from '@/lib/db';
import { v4 as uuidv4 } from 'uuid';
import { Dispute } from '@/types';

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const userId = (session.user as any).id;
  const role = (session.user as any).role;

  // Admins see all disputes
  const all = Array.from(disputes.values());
  const filtered = role === 'logistics_admin' ? all : all.filter(d => d.raisedBy === userId);

  return NextResponse.json({ disputes: filtered.sort((a, b) => b.createdAt.localeCompare(a.createdAt)) });
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const userId = (session.user as any).id;
  const { tripId, description, amount, driverName } = await req.json();

  if (!description) return NextResponse.json({ error: 'Description is required' }, { status: 400 });

  const dispute: Dispute = {
    id: `dispute-${uuidv4().slice(0, 8)}`,
    tripId: tripId || 'manual',
    raisedBy: userId,
    description,
    status: 'open',
    evidence: [],
    amount: amount || 0,
    driverName: driverName || 'Unknown Driver',
    createdAt: new Date().toISOString(),
  };

  disputes.set(dispute.id, dispute);
  return NextResponse.json({ dispute }, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { id, status, resolution, evidence } = await req.json();
  const dispute = disputes.get(id);
  if (!dispute) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  if (status) dispute.status = status;
  if (resolution) dispute.resolution = resolution;
  if (evidence) dispute.evidence = [...dispute.evidence, ...evidence];

  disputes.set(id, dispute);
  return NextResponse.json({ dispute });
}
