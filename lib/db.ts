// @ts-nocheck
import { User, Trip, Wallet, Transaction, Dispute, EmergencyAlert, Driver, Delivery } from '@/types';
import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';

// ─── Seed Data ───────────────────────────────────────────────────────────────

const hashSync = (pw: string) => bcrypt.hashSync(pw, 10);

export const users: Map<string, any> = new Map([
  ['rider-001', {
    id: 'rider-001', name: 'Oludare Olawale', phone: '+2348012345678',
    email: 'rider@xantco.demo', role: 'rider', avatar: '👤',
    rating: 4.8, isVerified: true, createdAt: '2024-01-15T10:00:00Z',
    passwordHash: hashSync('demo1234'),
  }],
  ['driver-001', {
    id: 'driver-001', name: 'Tobi Olawale', phone: '+2348098765432',
    email: 'driver@xantco.demo', role: 'driver', avatar: '👨‍✈️',
    rating: 4.98, isVerified: true, createdAt: '2024-01-10T08:00:00Z',
    passwordHash: hashSync('demo1234'),
    activeModes: ['keke', 'logistics'],
    isOnline: true,
    earnings: { daily: 12450, weekly: 87500, total: 1240000 },
    trips: 14, kycStatus: 'approved',
  } as Driver & { passwordHash: string }],
  ['admin-001', {
    id: 'admin-001', name: 'Xantco Admin', phone: '+2348000000001',
    email: 'admin@xantco.demo', role: 'logistics_admin', avatar: '🏢',
    isVerified: true, createdAt: '2024-01-01T00:00:00Z',
    passwordHash: hashSync('demo1234'),
  }],
]);

// Index by phone for login lookup
export const usersByPhone: Map<string, string> = new Map([
  ['+2348012345678', 'rider-001'],
  ['+2348098765432', 'driver-001'],
  ['+2348000000001', 'admin-001'],
]);

export const usersByEmail: Map<string, string> = new Map([
  ['rider@xantco.demo', 'rider-001'],
  ['driver@xantco.demo', 'driver-001'],
  ['admin@xantco.demo', 'admin-001'],
]);

// ─── Wallets ─────────────────────────────────────────────────────────────────

export const wallets: Map<string, Wallet> = new Map([
  ['rider-001', {
    userId: 'rider-001', balance: 42500, escrowHeld: 3200, currency: 'NGN',
    transactions: [
      { id: 'tx-001', userId: 'rider-001', type: 'ride_payment', amount: -1200,
        description: 'Keke Ride - VI to Lekki', status: 'success',
        escrowStatus: 'released', ref: 'XT-902', createdAt: '2024-10-15T12:45:00Z' },
      { id: 'tx-002', userId: 'rider-001', type: 'escrow_hold', amount: -2000,
        description: 'Logistics - Parcel Delivery', status: 'pending',
        escrowStatus: 'held', ref: 'XT-881', createdAt: '2024-10-14T16:20:00Z' },
      { id: 'tx-003', userId: 'rider-001', type: 'top_up', amount: 50000,
        description: 'Bank Deposit - Access Bank', status: 'success',
        ref: 'XT-800', createdAt: '2024-10-12T09:00:00Z' },
      { id: 'tx-004', userId: 'rider-001', type: 'ride_payment', amount: -1500,
        description: 'Xantco Go - Ajah to VI', status: 'success',
        escrowStatus: 'released', ref: 'XT-770', createdAt: '2024-10-11T08:30:00Z' },
    ],
  }],
  ['driver-001', {
    userId: 'driver-001', balance: 87500, escrowHeld: 0, currency: 'NGN',
    transactions: [
      { id: 'tx-d01', userId: 'driver-001', type: 'escrow_release', amount: 1200,
        description: 'Keke Ride earnings - VI to Lekki', status: 'success',
        escrowStatus: 'released', ref: 'XT-902', createdAt: '2024-10-15T13:10:00Z' },
      { id: 'tx-d02', userId: 'driver-001', type: 'escrow_release', amount: 4200,
        description: 'Corporate Go earnings', status: 'success',
        escrowStatus: 'released', ref: 'XT-880', createdAt: '2024-10-14T17:00:00Z' },
    ],
  }],
]);

// ─── Trips ───────────────────────────────────────────────────────────────────

export const trips: Map<string, Trip> = new Map([
  ['trip-001', {
    id: 'trip-001', riderId: 'rider-001', driverId: 'driver-001',
    vehicleMode: 'keke',
    pickup: { address: 'Victoria Island, Lagos', lat: 6.4281, lng: 3.4219 },
    dropoff: { address: 'Lekki Phase 1, Lagos', lat: 6.4698, lng: 3.5852 },
    fare: 1200, status: 'completed', escrowStatus: 'released',
    otp: '4829', otpVerified: true,
    createdAt: '2024-10-15T12:30:00Z', completedAt: '2024-10-15T12:55:00Z',
    driverName: 'Tobi Olawale', riderName: 'Oludare Olawale',
  }],
]);

// ─── Disputes ────────────────────────────────────────────────────────────────

export const disputes: Map<string, Dispute> = new Map([
  ['dispute-001', {
    id: 'dispute-001', tripId: 'trip-001', raisedBy: 'rider-001',
    description: 'Rider claims OTP was not requested but trip was marked completed.',
    status: 'under_review', evidence: ['gps_log_2901.csv', 'pickup_photo.jpg'],
    amount: 1200, driverName: 'Samuel Okon',
    createdAt: '2024-10-14T14:00:00Z',
  }],
  ['dispute-002', {
    id: 'dispute-002', tripId: 'trip-003', raisedBy: 'rider-001',
    description: 'Parcel not delivered but escrow was released.',
    status: 'resolved', evidence: ['delivery_photo.jpg'],
    amount: 3500, driverName: 'Emeka Chukwu',
    resolution: 'Rider refunded. Driver account flagged.',
    createdAt: '2024-10-12T10:00:00Z',
  }],
]);

// ─── Emergency Alerts ────────────────────────────────────────────────────────

export const emergencyAlerts: Map<string, EmergencyAlert> = new Map();

// ─── Logistics Deliveries ────────────────────────────────────────────────────

export const deliveries: Delivery[] = [
  { id: 'del-001', driverName: 'John Bello', type: 'Keke Delivery', destination: 'Ikeja, Lagos', escrowStatus: 'released', value: 1500 },
  { id: 'del-002', driverName: 'Chinwe Ade', type: 'Corporate Go', destination: 'Victoria Island', escrowStatus: 'held', value: 4200 },
  { id: 'del-003', driverName: 'Musa Yusuf', type: 'Heavy Cargo', destination: 'Apapa Wharf', escrowStatus: 'released', value: 12000 },
  { id: 'del-004', driverName: 'Amara Obi', type: 'Okada Express', destination: 'Surulere', escrowStatus: 'held', value: 800 },
  { id: 'del-005', driverName: 'Seun Lagos', type: 'Keke Delivery', destination: 'Yaba', escrowStatus: 'released', value: 2100 },
];

// ─── Helper functions ─────────────────────────────────────────────────────────

export function generateOTP(): string {
  return Math.floor(1000 + Math.random() * 9000).toString();
}

export function createTrip(data: Partial<Trip>): Trip {
  const id = `trip-${uuidv4().slice(0, 8)}`;
  const otp = generateOTP();
  const trip: Trip = {
    id, riderId: data.riderId!, driverId: 'driver-001',
    vehicleMode: data.vehicleMode || 'keke',
    pickup: data.pickup!,
    dropoff: data.dropoff!,
    fare: data.fare || 800,
    status: 'searching',
    escrowStatus: 'held',
    otp, otpVerified: false,
    createdAt: new Date().toISOString(),
    driverName: 'Tobi Olawale',
    riderName: 'Oludare Olawale',
  };
  trips.set(id, trip);

  // Deduct from wallet into escrow
  const wallet = wallets.get(data.riderId!);
  if (wallet) {
    wallet.balance -= trip.fare;
    wallet.escrowHeld += trip.fare;
    wallet.transactions.unshift({
      id: uuidv4(), userId: data.riderId!, type: 'escrow_hold',
      amount: -trip.fare, description: `${trip.vehicleMode} ride - ${trip.pickup.address} to ${trip.dropoff.address}`,
      status: 'pending', escrowStatus: 'held', ref: `XT-${id.slice(-4).toUpperCase()}`,
      createdAt: new Date().toISOString(),
    });
  }

  // Simulate driver acceptance after 3 seconds (in real app: websockets)
  setTimeout(() => {
    const t = trips.get(id);
    if (t && t.status === 'searching') {
      t.status = 'accepted';
      trips.set(id, t);
    }
  }, 3000);

  return trip;
}

export function verifyOTP(tripId: string, otp: string): { success: boolean; message: string } {
  const trip = trips.get(tripId);
  if (!trip) return { success: false, message: 'Trip not found' };
  if (trip.otpVerified) return { success: false, message: 'OTP already used' };
  if (trip.otp !== otp) return { success: false, message: 'Invalid OTP' };

  trip.otpVerified = true;
  trip.status = 'completed';
  trip.escrowStatus = 'released';
  trip.completedAt = new Date().toISOString();
  trips.set(tripId, trip);

  // Release escrow from rider wallet, credit driver
  const riderWallet = wallets.get(trip.riderId);
  if (riderWallet) {
    riderWallet.escrowHeld = Math.max(0, riderWallet.escrowHeld - trip.fare);
    const tx = riderWallet.transactions.find(t => t.ref.includes(tripId.slice(-4).toUpperCase()));
    if (tx) { tx.status = 'success'; tx.escrowStatus = 'released'; }
  }

  const driverWallet = wallets.get(trip.driverId!);
  if (driverWallet) {
    driverWallet.balance += trip.fare;
    driverWallet.transactions.unshift({
      id: uuidv4(), userId: trip.driverId!, type: 'escrow_release',
      amount: trip.fare, description: `Earnings - ${trip.vehicleMode} ride`,
      status: 'success', escrowStatus: 'released',
      ref: `XT-${tripId.slice(-4).toUpperCase()}`,
      createdAt: new Date().toISOString(),
    });
  }

  return { success: true, message: 'OTP verified. Escrow released to driver.' };
}

export function topUpWallet(userId: string, amount: number): { success: boolean } {
  const wallet = wallets.get(userId);
  if (!wallet) return { success: false };
  wallet.balance += amount;
  wallet.transactions.unshift({
    id: uuidv4(), userId, type: 'top_up',
    amount, description: 'Wallet Top Up',
    status: 'success', ref: `XT-${Math.floor(Math.random() * 9000 + 1000)}`,
    createdAt: new Date().toISOString(),
  });
  return { success: true };
}

export function createEmergencyAlert(userId: string, location: { address: string; lat: number; lng: number }): EmergencyAlert {
  const alert: EmergencyAlert = {
    id: uuidv4(), userId,
    location, type: 'medical',
    status: 'dispatched',
    eta: Math.floor(Math.random() * 120 + 60),
    responderName: 'Lagos Emergency Response Unit',
    createdAt: new Date().toISOString(),
  };
  emergencyAlerts.set(alert.id, alert);
  return alert;
}
