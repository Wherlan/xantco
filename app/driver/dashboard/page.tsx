'use client';
import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';

const MODES = [
  { id: 'keke', icon: '🛺', label: 'Keke Transit' },
  { id: 'logistics', icon: '📦', label: 'Logistics Delivery' },
  { id: 'car', icon: '🚗', label: 'Private Car' },
  { id: 'okada', icon: '🏍️', label: 'Okada Express' },
];

const DIAG = {
  fatigue: 'Optimal (Low)',
  battery: '88% Health',
  gps: 'Excellent',
  camera: 'Ready',
};

export default function DriverDashboard() {
  const { data: session } = useSession();
  const router = useRouter();
  const [isOnline, setIsOnline] = useState(true);
  const [activeModes, setActiveModes] = useState<string[]>(['keke', 'logistics']);
  const [wallet, setWallet] = useState<any>(null);
  const [trips, setTrips] = useState<any[]>([]);
  const [incomingRide, setIncomingRide] = useState<any>(null);
  const [accepted, setAccepted] = useState(false);

  useEffect(() => {
    fetch('/api/wallet').then(r => r.json()).then(d => setWallet(d.wallet));
    fetch('/api/trips').then(r => r.json()).then(d => setTrips(d.trips || []));

    // Simulate incoming ride request when online
    const t = setTimeout(() => {
      if (isOnline) {
        setIncomingRide({
          id: 'live-001', riderName: 'Funke Adeyemi', pickup: 'Adeola Odeku, VI',
          dropoff: 'Onikan, Lagos Island', vehicleMode: 'keke', fare: 950, distance: '3.2km',
        });
      }
    }, 6000);
    return () => clearTimeout(t);
  }, [isOnline]);

  function toggleMode(id: string) {
    setActiveModes(m => m.includes(id) ? m.filter(x => x !== id) : [...m, id]);
  }

  function acceptRide() { setAccepted(true); setIncomingRide(null); }
  function declineRide() { setIncomingRide(null); }

  const earnings = wallet ? wallet.balance : 87500;
  const todayTrips = trips.filter(t => {
    const today = new Date().toDateString();
    return new Date(t.createdAt).toDateString() === today;
  }).length || 14;

  const weekEarnings = Math.round(earnings * 7);

  return (
    <div style={{ backgroundColor:'var(--xt-bg)',minHeight:'100vh',padding:'20px',paddingBottom:100,color:'var(--xt-text)' }}>

      {/* Incoming ride popup */}
      {incomingRide && !accepted && (
        <div style={{ position:'fixed',inset:0,background:'rgba(0,0,0,0.8)',zIndex:300,display:'flex',alignItems:'flex-end' }}>
          <div style={{ background:'var(--xt-surface)',border:'1px solid var(--xt-primary)',borderRadius:'32px 32px 0 0',padding:28,width:'100%',maxWidth:480,animation:'fadeUp 0.3s ease' }}>
            <div style={{ display:'flex',alignItems:'center',gap:12,marginBottom:20 }}>
              <div style={{ width:48,height:48,borderRadius:14,background:'var(--xt-card)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:22 }}>🧍</div>
              <div>
                <div style={{ fontWeight:700,fontSize:16 }}>{incomingRide.riderName}</div>
                <div style={{ fontSize:12,color:'var(--xt-muted)' }}>Verified Rider · {incomingRide.vehicleMode === 'keke' ? '🛺' : '🚗'} {incomingRide.vehicleMode}</div>
              </div>
              <div style={{ marginLeft:'auto',textAlign:'right' }}>
                <div style={{ fontFamily:'Syne,sans-serif',fontSize:22,fontWeight:800,color:'var(--xt-primary)' }}>₦{incomingRide.fare}</div>
                <div style={{ fontSize:11,color:'var(--xt-muted)' }}>{incomingRide.distance}</div>
              </div>
            </div>
            <div style={{ background:'var(--xt-card)',borderRadius:16,padding:16,marginBottom:20 }}>
              <div style={{ display:'flex',gap:8,alignItems:'center',marginBottom:6,fontSize:13 }}>
                <div style={{ width:8,height:8,borderRadius:'50%',background:'var(--xt-primary)' }} />
                <span>{incomingRide.pickup}</span>
              </div>
              <div style={{ display:'flex',gap:8,alignItems:'center',fontSize:13 }}>
                <div style={{ width:8,height:8,borderRadius:'50%',background:'#FF4545' }} />
                <span>{incomingRide.dropoff}</span>
              </div>
            </div>
            <div style={{ background:'rgba(0,229,160,0.07)',border:'1px solid rgba(0,229,160,0.15)',borderRadius:12,padding:'10px 14px',marginBottom:20,fontSize:12,color:'var(--xt-primary)' }}>
              🔒 Escrow guaranteed — ₦{incomingRide.fare} held until OTP confirmation
            </div>
            <div style={{ display:'flex',gap:12 }}>
              <button onClick={declineRide}
                style={{ flex:1,background:'var(--xt-card)',border:'1px solid var(--xt-border)',color:'#FF4545',padding:16,borderRadius:16,fontWeight:700,cursor:'pointer',fontFamily:'Space Grotesk,sans-serif' }}>Decline</button>
              <button onClick={acceptRide}
                style={{ flex:2,background:'var(--xt-primary)',color:'var(--xt-bg)',border:'none',padding:16,borderRadius:16,fontWeight:700,cursor:'pointer',fontFamily:'Space Grotesk,sans-serif',fontSize:15 }}>Accept Ride</button>
            </div>
          </div>
        </div>
      )}

      {/* Active trip banner */}
      {accepted && (
        <div style={{ background:'rgba(0,229,160,0.08)',border:'1px solid rgba(0,229,160,0.25)',borderRadius:20,padding:16,marginBottom:20,display:'flex',alignItems:'center',gap:12 }}>
          <span style={{ fontSize:24,animation:'blink 2s infinite' }}>🚗</span>
          <div>
            <div style={{ fontWeight:700,fontSize:14 }}>Trip in Progress</div>
            <div style={{ fontSize:12,color:'var(--xt-muted)' }}>Heading to Adeola Odeku, VI</div>
          </div>
          <button onClick={() => setAccepted(false)} style={{ marginLeft:'auto',background:'var(--xt-card)',border:'1px solid var(--xt-border)',color:'#fff',padding:'8px 14px',borderRadius:10,cursor:'pointer',fontSize:12,fontFamily:'Space Grotesk,sans-serif' }}>Complete</button>
        </div>
      )}

      {/* Header */}
      <div style={{ display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:24 }}>
        <div style={{ display:'flex',alignItems:'center',gap:12 }}>
          <div style={{ width:48,height:48,borderRadius:14,background:'var(--xt-card)',border:'1px solid var(--xt-primary)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:20 }}>👨‍✈️</div>
          <div>
            <div style={{ fontWeight:700 }}>{session?.user?.name || 'Tobi Olawale'}</div>
            <div style={{ fontSize:11,color:'var(--xt-muted)' }}>★ 4.98 Rating</div>
          </div>
        </div>
        {/* Online/Offline toggle */}
        <div style={{ background:'var(--xt-card)',border:'1px solid var(--xt-border)',borderRadius:20,padding:4,display:'flex',width:140 }}>
          {['Off','Online'].map((s, i) => (
            <button key={s} onClick={() => setIsOnline(i===1)}
              style={{ flex:1,padding:8,borderRadius:16,fontSize:12,fontWeight:700,cursor:'pointer',border:'none',fontFamily:'Space Grotesk,sans-serif',background:((i===1&&isOnline)||(i===0&&!isOnline))?'var(--xt-primary)':'transparent',color:((i===1&&isOnline)||(i===0&&!isOnline))?'var(--xt-bg)':'var(--xt-muted)',transition:'0.3s' }}>
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Offline banner */}
      {!isOnline && (
        <div style={{ background:'rgba(255,69,69,0.08)',border:'1px solid rgba(255,69,69,0.2)',borderRadius:16,padding:'12px 16px',marginBottom:20,fontSize:13,color:'#FF4545',textAlign:'center',fontWeight:600 }}>
          🔴 You are offline — go online to receive ride requests
        </div>
      )}

      {/* Metrics */}
      <div style={{ display:'grid',gridTemplateColumns:'1fr 1fr',gap:12,marginBottom:20 }}>
        <div style={{ background:'var(--xt-surface)',border:'1px solid var(--xt-border)',borderRadius:24,padding:20 }}>
          <span style={{ fontSize:11,color:'var(--xt-muted)',textTransform:'uppercase',letterSpacing:1 }}>Daily Earnings</span>
          <div style={{ fontFamily:'Syne,sans-serif',fontSize:26,fontWeight:800,marginTop:4 }}>₦{(12450).toLocaleString()}</div>
        </div>
        <div style={{ background:'var(--xt-surface)',border:'1px solid var(--xt-border)',borderRadius:24,padding:20 }}>
          <span style={{ fontSize:11,color:'var(--xt-muted)',textTransform:'uppercase',letterSpacing:1 }}>Trips Today</span>
          <div style={{ fontFamily:'Syne,sans-serif',fontSize:26,fontWeight:800,marginTop:4 }}>{todayTrips}</div>
        </div>
        <div style={{ background:'var(--xt-surface)',border:'1px solid var(--xt-border)',borderRadius:24,padding:20 }}>
          <span style={{ fontSize:11,color:'var(--xt-muted)',textTransform:'uppercase',letterSpacing:1 }}>Weekly Total</span>
          <div style={{ fontFamily:'Syne,sans-serif',fontSize:22,fontWeight:800,marginTop:4,color:'var(--xt-primary)' }}>₦{(87500).toLocaleString()}</div>
        </div>
        <div style={{ background:'var(--xt-surface)',border:'1px solid var(--xt-border)',borderRadius:24,padding:20 }}>
          <span style={{ fontSize:11,color:'var(--xt-muted)',textTransform:'uppercase',letterSpacing:1 }}>Rating</span>
          <div style={{ fontFamily:'Syne,sans-serif',fontSize:26,fontWeight:800,marginTop:4,color:'#FFB800' }}>★ 4.98</div>
        </div>
      </div>

      {/* Mode selector */}
      <div style={{ background:'var(--xt-surface)',border:'1px solid var(--xt-border)',borderRadius:24,padding:20,marginBottom:20 }}>
        <div style={{ fontSize:13,fontWeight:700,marginBottom:12,color:'var(--xt-muted)',textTransform:'uppercase',letterSpacing:1 }}>Active Service Modes</div>
        {MODES.map((mode, i) => (
          <div key={mode.id} style={{ display:'flex',justifyContent:'space-between',alignItems:'center',padding:'12px 0',borderBottom:i<MODES.length-1?'1px solid var(--xt-border)':'none' }}>
            <div style={{ display:'flex',alignItems:'center',gap:12 }}>
              <span style={{ fontSize:20,opacity:activeModes.includes(mode.id)?1:0.4 }}>{mode.icon}</span>
              <span style={{ fontSize:14,fontWeight:600 }}>{mode.label}</span>
            </div>
            {/* Custom checkbox */}
            <div onClick={() => toggleMode(mode.id)}
              style={{ width:22,height:22,borderRadius:6,border:`2px solid ${activeModes.includes(mode.id)?'var(--xt-primary)':'var(--xt-border)'}`,background:activeModes.includes(mode.id)?'var(--xt-primary)':'transparent',display:'flex',alignItems:'center',justifyContent:'center',cursor:'pointer',transition:'0.3s',fontSize:13,color:'var(--xt-bg)' }}>
              {activeModes.includes(mode.id) && '✓'}
            </div>
          </div>
        ))}
      </div>

      {/* EmotiSense Diagnostics */}
      <div style={{ background:'linear-gradient(145deg,#121829,#050810)',border:'1px solid var(--xt-border)',borderRadius:24,padding:20,marginBottom:16 }}>
        <div style={{ display:'flex',alignItems:'center',gap:8,marginBottom:16,fontWeight:700,fontSize:14 }}>
          <div style={{ width:8,height:8,background:'var(--xt-primary)',borderRadius:'50%',boxShadow:'0 0 10px var(--xt-primary)',animation:'blink 2s infinite' }} />
          EMOTISENSE SAFETY AI
        </div>
        {[
          { label:'Fatigue Level', value:'Optimal (Low)', color:'var(--xt-primary)' },
          { label:'Device SOH (Battery)', value:'88% Health', color:'var(--xt-primary)' },
          { label:'GPS Signal Strength', value:'Excellent', color:'var(--xt-primary)' },
          { label:'Face-AI Camera', value:'Ready', color:'var(--xt-primary)' },
        ].map(s => (
          <div key={s.label} style={{ display:'flex',justifyContent:'space-between',fontSize:13,marginBottom:10 }}>
            <span style={{ color:'var(--xt-muted)' }}>{s.label}</span>
            <span style={{ color:s.color,fontWeight:600 }}>{s.value}</span>
          </div>
        ))}
        <div style={{ height:4,background:'var(--xt-border)',borderRadius:2,marginTop:12,overflow:'hidden' }}>
          <div style={{ width:'88%',height:'100%',background:'linear-gradient(90deg,var(--xt-primary),#00b4d8)',borderRadius:2 }} />
        </div>
      </div>

      {/* Wallet button */}
      <button onClick={() => router.push('/rider/wallet')}
        style={{ width:'100%',background:'var(--xt-card)',border:'1px solid var(--xt-border)',color:'#fff',padding:16,borderRadius:16,fontFamily:'Space Grotesk,sans-serif',fontWeight:600,cursor:'pointer',fontSize:14,marginBottom:8 }}>
        💰 Wallet & Payouts
      </button>
      <button onClick={() => router.push('/driver/kyc')}
        style={{ width:'100%',background:'var(--xt-card)',border:'1px solid var(--xt-border)',color:'#fff',padding:16,borderRadius:16,fontFamily:'Space Grotesk,sans-serif',fontWeight:600,cursor:'pointer',fontSize:14 }}>
        🪪 KYC & Documents
      </button>
    </div>
  );
}
