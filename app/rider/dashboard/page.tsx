'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

const RIDE_TYPES = [
  { mode: 'keke', icon: '🛺', label: 'Keke', price: 800 },
  { mode: 'car', icon: '🚗', label: 'Xantco Go', price: 2100 },
  { mode: 'okada', icon: '🏍️', label: 'Okada', price: 600 },
  { mode: 'logistics', icon: '📦', label: 'Logistics', price: 1500 },
  { mode: 'ambulance', icon: '🚑', label: 'Ambulance', price: 0 },
];

const PICKUP_OPTIONS = ['Victoria Island, Lagos','Lekki Phase 1','Ikeja','Surulere','Yaba','Ajah','Ikoyi','Oshodi'];
const DROPOFF_OPTIONS = ['Lekki Phase 1','Victoria Island, Lagos','Apapa','Ikeja','Surulere','Maryland','Gbagada'];

export default function RiderDashboard() {
  const router = useRouter();
  const [selectedMode, setSelectedMode] = useState(0);
  const [pickup, setPickup] = useState('Victoria Island, Lagos');
  const [dropoff, setDropoff] = useState('Lekki Phase 1');
  const [loading, setLoading] = useState(false);
  const [trip, setTrip] = useState<any>(null);
  const [otpInput, setOtpInput] = useState('');
  const [otpError, setOtpError] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [completed, setCompleted] = useState(false);

  const mode = RIDE_TYPES[selectedMode];

  async function bookRide() {
    setLoading(true);
    const res = await fetch('/api/trips', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ vehicleMode: mode.mode, pickup, dropoff, fare: mode.price }),
    });
    const data = await res.json();
    setLoading(false);
    if (res.ok) setTrip(data.trip);
  }

  async function verifyOTP() {
    if (!otpInput || otpInput.length !== 4) { setOtpError('Enter the 4-digit OTP'); return; }
    setVerifying(true);
    setOtpError('');
    const res = await fetch('/api/otp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tripId: trip.id, otp: otpInput }),
    });
    const data = await res.json();
    setVerifying(false);
    if (res.ok && data.success) {
      setCompleted(true);
      setTimeout(() => { setTrip(null); setCompleted(false); setOtpInput(''); }, 3000);
    } else {
      setOtpError(data.message || 'Invalid OTP');
    }
  }

  const tripStatuses: Record<string, string> = {
    searching: 'Finding your driver…',
    accepted: 'Driver on the way!',
    in_progress: 'Trip in progress',
    completed: 'Trip completed ✓',
  };

  return (
    <div style={{ height:'100vh',overflow:'hidden',position:'relative',background:'var(--xt-bg)' }}>
      {/* Map background */}
      <div style={{ position:'absolute',inset:0,background:'radial-gradient(circle at center,#1a2235 0%,#050810 100%)',zIndex:1 }}>
        <div className="map-grid" style={{ position:'absolute',inset:0,zIndex:2 }} />
        {/* Simulated map dots */}
        {[{x:30,y:40},{x:60,y:55},{x:45,y:30},{x:70,y:25},{x:20,y:65}].map((d,i)=>(
          <div key={i} style={{ position:'absolute',left:`${d.x}%`,top:`${d.y}%`,width:8,height:8,background:'var(--xt-primary)',borderRadius:'50%',opacity:0.4,boxShadow:'0 0 8px var(--xt-primary)',zIndex:3 }} />
        ))}
        {/* Driver dot */}
        <div style={{ position:'absolute',left:'52%',top:'48%',width:12,height:12,background:'var(--xt-primary)',borderRadius:'50%',boxShadow:'0 0 16px var(--xt-primary)',zIndex:3,animation:'pulse-glow 2s infinite' }} />
      </div>

      {/* Top search bars */}
      <div style={{ position:'absolute',top:20,left:20,right:20,zIndex:10,display:'flex',flexDirection:'column',gap:10 }}>
        <div style={{ background:'var(--xt-surface)',border:'1px solid var(--xt-border)',borderRadius:20,padding:16,display:'flex',alignItems:'center',gap:12,backdropFilter:'blur(20px)',boxShadow:'0 10px 30px rgba(0,0,0,0.5)' }}>
          <div style={{ width:8,height:8,borderRadius:'50%',background:'var(--xt-primary)',boxShadow:'0 0 10px var(--xt-primary)' }} />
          <select value={pickup} onChange={e=>setPickup(e.target.value)}
            style={{ flex:1,background:'transparent',border:'none',color:'var(--xt-text)',fontSize:14,fontWeight:500,outline:'none',fontFamily:'Space Grotesk,sans-serif' }}>
            {PICKUP_OPTIONS.map(o=><option key={o} value={o} style={{ background:'var(--xt-card)' }}>{o}</option>)}
          </select>
        </div>
        <div style={{ background:'var(--xt-surface)',border:'1px solid var(--xt-border)',borderRadius:20,padding:16,display:'flex',alignItems:'center',gap:12,backdropFilter:'blur(20px)',boxShadow:'0 10px 30px rgba(0,0,0,0.5)' }}>
          <div style={{ width:8,height:8,borderRadius:'50%',background:'#FF4545' }} />
          <select value={dropoff} onChange={e=>setDropoff(e.target.value)}
            style={{ flex:1,background:'transparent',border:'none',color:'var(--xt-text)',fontSize:14,fontWeight:500,outline:'none',fontFamily:'Space Grotesk,sans-serif' }}>
            {DROPOFF_OPTIONS.map(o=><option key={o} value={o} style={{ background:'var(--xt-card)' }}>{o}</option>)}
          </select>
        </div>
      </div>

      {/* SOS FAB */}
      <button onClick={() => router.push('/rider/siren')}
        style={{ position:'absolute',right:20,bottom:360,width:56,height:56,background:'#FF4545',borderRadius:'50%',display:'flex',alignItems:'center',justifyContent:'center',fontSize:22,zIndex:15,boxShadow:'0 0 20px rgba(255,69,69,0.4)',cursor:'pointer',border:'none',animation:'pulse-red 1.5s infinite' }}>
        🚨
      </button>

      {/* Booking sheet */}
      <div style={{ position:'absolute',bottom:0,left:0,right:0,background:'var(--xt-surface)',borderTop:'1px solid var(--xt-border)',borderRadius:'32px 32px 0 0',padding:24,zIndex:20,backdropFilter:'blur(20px)',maxHeight:'65%',overflowY:'auto' }}>
        <div style={{ width:40,height:4,background:'var(--xt-border)',borderRadius:2,margin:'0 auto 20px' }} />

        {/* Active trip view */}
        {trip && !completed && (
          <div style={{ animation:'fadeUp 0.4s ease forwards' }}>
            <div style={{ display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:20 }}>
              <h2 style={{ fontFamily:'Syne,sans-serif',fontSize:18,fontWeight:800 }}>
                {tripStatuses[trip.status] || 'On the way'}
              </h2>
              <span style={{ fontSize:12,color:'var(--xt-primary)',fontWeight:700 }}>Ref: {trip.id.slice(-6).toUpperCase()}</span>
            </div>

            <div style={{ background:'var(--xt-card)',borderRadius:20,padding:20,marginBottom:16 }}>
              <div style={{ display:'flex',alignItems:'center',gap:12,marginBottom:12 }}>
                <span style={{ fontSize:24 }}>👨‍✈️</span>
                <div>
                  <div style={{ fontWeight:700 }}>{trip.driverName}</div>
                  <div style={{ fontSize:12,color:'var(--xt-muted)' }}>★ 4.98 · {mode.icon} {mode.label}</div>
                </div>
                <div style={{ marginLeft:'auto',textAlign:'right' }}>
                  <div style={{ fontWeight:700,fontSize:18 }}>₦{trip.fare.toLocaleString()}</div>
                  <div style={{ fontSize:11,color:'var(--xt-amber)' }}>In Escrow 🔒</div>
                </div>
              </div>
            </div>

            {/* OTP entry when in-progress or accepted */}
            <div style={{ background:'rgba(255,184,0,0.08)',border:'1px solid rgba(255,184,0,0.2)',borderRadius:16,padding:16,marginBottom:16 }}>
              <div style={{ display:'flex',gap:8,alignItems:'center',marginBottom:8 }}>
                <span>🔐</span>
                <span style={{ fontWeight:700,fontSize:14,color:'var(--xt-amber)' }}>Enter Arrival OTP</span>
              </div>
              <p style={{ fontSize:12,color:'var(--xt-muted)',marginBottom:12 }}>
                Your driver will give you a 4-digit code when you arrive. Enter it to release their payment.
              </p>
              {/* DEMO: Show OTP hint */}
              <p style={{ fontSize:11,color:'rgba(0,229,160,0.6)',marginBottom:12 }}>
                Demo hint — your OTP is: <strong style={{ color:'var(--xt-primary)' }}>{trip.otp}</strong>
              </p>
              <div style={{ display:'flex',gap:10 }}>
                <input type="text" maxLength={4} value={otpInput} onChange={e=>setOtpInput(e.target.value.replace(/\D/g,''))}
                  placeholder="0000"
                  style={{ flex:1,background:'var(--xt-card)',border:`1px solid ${otpError?'var(--xt-red)':'var(--xt-border)'}`,borderRadius:12,padding:'14px 16px',color:'#fff',fontSize:20,letterSpacing:8,textAlign:'center',fontFamily:'Space Grotesk,sans-serif',outline:'none' }} />
                <button onClick={verifyOTP} disabled={verifying}
                  style={{ background:'var(--xt-primary)',color:'var(--xt-bg)',border:'none',padding:'14px 24px',borderRadius:12,fontWeight:700,cursor:'pointer',fontSize:14,fontFamily:'Space Grotesk,sans-serif' }}>
                  {verifying ? '…' : 'Verify'}
                </button>
              </div>
              {otpError && <p style={{ color:'var(--xt-red)',fontSize:12,marginTop:8 }}>{otpError}</p>}
            </div>
          </div>
        )}

        {/* Trip completed */}
        {completed && (
          <div style={{ textAlign:'center',padding:'20px 0',animation:'fadeUp 0.4s ease' }}>
            <div style={{ fontSize:48,marginBottom:12 }}>🎉</div>
            <h2 style={{ fontFamily:'Syne,sans-serif',fontSize:22,marginBottom:8,fontWeight:800 }}>Trip Complete!</h2>
            <p style={{ color:'var(--xt-muted)',fontSize:14 }}>Escrow released. ₦{mode.price.toLocaleString()} sent to driver.</p>
            <div style={{ width:48,height:4,background:'var(--xt-primary)',borderRadius:2,margin:'20px auto 0' }} />
          </div>
        )}

        {/* Booking view */}
        {!trip && !completed && (
          <>
            <div style={{ display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:16 }}>
              <span style={{ fontFamily:'Syne,sans-serif',fontSize:18,fontWeight:800 }}>Choose Service</span>
              <span style={{ fontSize:12,color:'var(--xt-primary)',fontWeight:700 }}>~4 mins away</span>
            </div>

            {/* Ride type selector */}
            <div style={{ display:'flex',gap:12,overflowX:'auto',paddingBottom:10,scrollbarWidth:'none',marginBottom:20 }}>
              {RIDE_TYPES.map((t, i) => (
                <div key={t.mode} onClick={() => setSelectedMode(i)}
                  style={{ minWidth:100,background: i===selectedMode?'rgba(0,229,160,0.05)':'var(--xt-card)',border:`1px solid ${i===selectedMode?'var(--xt-primary)':'var(--xt-border)'}`,borderRadius:20,padding:16,textAlign:'center',cursor:'pointer',transition:'0.3s' }}>
                  <span style={{ fontSize:24,display:'block',marginBottom:8 }}>{t.icon}</span>
                  <span style={{ fontSize:12,fontWeight:700,display:'block' }}>{t.label}</span>
                  <span style={{ fontSize:11,color:'var(--xt-muted)' }}>{t.price ? `₦${t.price.toLocaleString()}` : 'Priority'}</span>
                </div>
              ))}
            </div>

            {/* Escrow banner */}
            <div style={{ background:'rgba(255,184,0,0.08)',border:'1px solid rgba(255,184,0,0.2)',borderRadius:16,padding:16,marginBottom:20,display:'flex',gap:12,alignItems:'flex-start' }}>
              <span style={{ fontSize:20 }}>🔐</span>
              <div>
                <div style={{ fontWeight:700,fontSize:14,color:'var(--xt-amber)',marginBottom:4 }}>Smart Escrow Protection</div>
                <p style={{ fontSize:12,color:'var(--xt-muted)',lineHeight:1.4 }}>
                  Your ₦{mode.price.toLocaleString()} is held safely. The driver only receives payment once you arrive and provide the verification code.
                </p>
              </div>
            </div>

            {/* Payment + confirm */}
            <div style={{ display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:20 }}>
              <div style={{ display:'flex',alignItems:'center',gap:10 }}>
                <span style={{ fontSize:20 }}>💳</span>
                <div>
                  <div style={{ fontSize:13,fontWeight:600 }}>Wallet Balance</div>
                  <div style={{ fontSize:11,color:'var(--xt-muted)' }}>Escrow payment</div>
                </div>
              </div>
              <div style={{ textAlign:'right' }}>
                <div style={{ fontSize:18,fontWeight:700 }}>₦{mode.price.toLocaleString()}</div>
              </div>
            </div>

            <button onClick={bookRide} disabled={loading}
              style={{ width:'100%',background:'var(--xt-primary)',color:'var(--xt-bg)',border:'none',padding:18,borderRadius:16,fontFamily:'Space Grotesk,sans-serif',fontWeight:700,fontSize:16,cursor:'pointer',boxShadow:'0 10px 20px rgba(0,229,160,0.2)',opacity:loading?0.7:1 }}>
              {loading ? 'Booking…' : `Confirm ${mode.label} Request`}
            </button>
          </>
        )}

        <div style={{ height:80 }} /> {/* Nav spacer */}
      </div>
    </div>
  );
}
