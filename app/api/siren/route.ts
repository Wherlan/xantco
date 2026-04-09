import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { createEmergencyAlert, emergencyAlerts } from '@/lib/db';

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const userId = (session.user as any).id;
  const { location, type } = await req.json();

  const alert = createEmergencyAlert(userId, location || {
    address: 'Victoria Island, Lagos',
    lat: 6.4281,
    lng: 3.4219,
  });

  // Simulate ETA counting down
  const startEta = alert.eta;
  let elapsed = 0;
  const interval = setInterval(() => {
    elapsed += 10;
    const a = emergencyAlerts.get(alert.id);
    if (a) {
      a.eta = Math.max(0, startEta - elapsed);
      if (a.eta === 0) {
        a.status = 'responding';
        clearInterval(interval);
      }
      emergencyAlerts.set(alert.id, a);
    }
  }, 10000);

  return NextResponse.json({ alert });
}

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const alertId = searchParams.get('id');

  if (alertId) {
    const alert = emergencyAlerts.get(alertId);
    if (!alert) return NextResponse.json({ error: 'Alert not found' }, { status: 404 });
    return NextResponse.json({ alert });
  }

  const userId = (session.user as any).id;
  const userAlerts = Array.from(emergencyAlerts.values()).filter(a => a.userId === userId);
  return NextResponse.json({ alerts: userAlerts });
}

export async function DELETE(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const alertId = searchParams.get('id');
  if (alertId) emergencyAlerts.delete(alertId);

  return NextResponse.json({ success: true });
}
