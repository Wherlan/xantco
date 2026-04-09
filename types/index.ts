export type UserRole = 'rider' | 'driver' | 'logistics_admin';

export interface User {
  id: string;
  name: string;
  phone: string;
  email?: string;
  role: UserRole;
  avatar?: string;
  rating?: number;
  isVerified: boolean;
  createdAt: string;
}

export interface Driver extends User {
  role: 'driver';
  activeModes: VehicleMode[];
  isOnline: boolean;
  earnings: { daily: number; weekly: number; total: number };
  rating: number;
  trips: number;
  kycStatus: 'pending' | 'approved' | 'rejected';
}

export type VehicleMode = 'keke' | 'okada' | 'car' | 'logistics' | 'ambulance';

export type TripStatus = 'searching' | 'accepted' | 'in_progress' | 'completed' | 'cancelled' | 'disputed';
export type EscrowStatus = 'held' | 'released' | 'refunded' | 'disputed';

export interface Trip {
  id: string;
  riderId: string;
  driverId?: string;
  vehicleMode: VehicleMode;
  pickup: Location;
  dropoff: Location;
  fare: number;
  status: TripStatus;
  escrowStatus: EscrowStatus;
  otp?: string;
  otpVerified: boolean;
  createdAt: string;
  completedAt?: string;
  driverName?: string;
  riderName?: string;
}

export interface Location {
  address: string;
  lat: number;
  lng: number;
}

export type TransactionType = 'ride_payment' | 'top_up' | 'withdrawal' | 'escrow_hold' | 'escrow_release' | 'refund';

export interface Transaction {
  id: string;
  userId: string;
  type: TransactionType;
  amount: number;
  description: string;
  status: 'success' | 'pending' | 'failed';
  escrowStatus?: EscrowStatus;
  ref: string;
  createdAt: string;
}

export interface Wallet {
  userId: string;
  balance: number;
  escrowHeld: number;
  currency: 'NGN' | 'USDT';
  transactions: Transaction[];
}

export type DisputeStatus = 'open' | 'under_review' | 'resolved' | 'escalated';

export interface Dispute {
  id: string;
  tripId: string;
  raisedBy: string;
  description: string;
  status: DisputeStatus;
  evidence: string[];
  amount: number;
  resolution?: string;
  createdAt: string;
  driverName: string;
}

export interface EmergencyAlert {
  id: string;
  userId: string;
  location: Location;
  type: 'medical' | 'security' | 'accident';
  status: 'dispatched' | 'responding' | 'resolved';
  eta: number;
  responderName?: string;
  createdAt: string;
}

export interface DiagnosticData {
  batteryHealth: number;
  gpsAccuracy: 'excellent' | 'good' | 'poor';
  fatigueLevel: 'optimal' | 'moderate' | 'high';
  cameraReady: boolean;
}

export interface LogisticsStats {
  activeDeliveries: number;
  totalFleet: number;
  escrowVolume: number;
  avgDeliveryTime: number;
}

export interface Delivery {
  id: string;
  driverName: string;
  type: string;
  destination: string;
  escrowStatus: EscrowStatus;
  value: number;
}
