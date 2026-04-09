import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { createTrip, wallets } from '@/lib/db';

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { vehicleMode, pickup, dropoff, fare } = await req.json();
  const userId = (session.user as any).id;

  // Check wallet balance
  const wallet = wallets.get(userId);
  if (!wallet || wallet.balance < fare) {
    return NextResponse.json({ error: 'Insufficient wallet balance. Please top up.' }, { status: 400 });
  }

  const trip = createTrip({
    riderId: userId,
    vehicleMode,
    pickup: { address: pickup, lat: 6.4281 + Math.random() * 0.05, lng: 3.4219 + Math.random() * 0.05 },
    dropoff: { address: dropoff, lat: 6.4698 + Math.random() * 0.05, lng: 3.5852 + Math.random() * 0.05 },
    fare,
  });

  // Simulate driver accepting after 2s
  setTimeout(() => {
    trip.status = 'accepted';
  }, 2000);

  return NextResponse.json({ trip });
}

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const userId = (session.user as any).id;
  const { trips } = await import('@/lib/db');
  const userTrips = Array.from(trips.values()).filter(t => t.riderId === userId || t.driverId === userId);
  return NextResponse.json({ trips: userTrips.sort((a, b) => b.createdAt.localeCompare(a.createdAt)) });
}
