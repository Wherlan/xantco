'use client';
import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';

export default function SirenPage() {
  const router = useRouter();
  const [phase, setPhase] = useState<'confirm' | 'active' | 'cancelled'>('confirm');
  const [alert, setAlert] = useState<any>(null);
  const [eta, setEta] = useState(0);
  const [loading, setLoading] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [chatMsg, setChatMsg] = useState('');
  const [chatLog, setChatLog] = useState<{from:string,text:string}[]>([
    { from: 'responder', text: 'Emergency unit dispatched. Stay calm and remain at your location.' },
  ]);
  const intervalRef = useRef<any>(null);

  async function dispatch() {
    setLoading(true);
    const res = await fetch('/api/siren', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'medical' }),
    });
    const data = await res.json();
    setLoading(false);
    if (res.ok) {
      setAlert(data.alert);
      setEta(data.alert.eta);
      setPhase('active');

      // Local countdown
      intervalRef.current = setInterval(() => {
        setEta(prev => {
          if (prev <= 1) { clearInterval(intervalRef.current); return 0; }
          return prev - 1;
        });
      }, 1000);
    }
  }

  async function cancelAlert() {
    if (alert) await fetch(`/api/siren?id=${alert.id}`, { method: 'DELETE' });
    clearInterval(intervalRef.current);
    setPhase('cancelled');
    setTimeout(() => router.push('/rider/dashboard'), 2000);
  }

  useEffect(() => () => clearInterval(intervalRef.current), []);

  const fmtEta = (secs: number) => {
    const m = Math.floor(secs / 60).toString().padStart(2, '0');
    const s = (secs % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  function sendChat() {
    if (!chatMsg.trim()) return;
    setChatLog(l => [...l, { from: 'user', text: chatMsg }]);
    const reply = chatMsg.toLowerCase().includes('ambulan') ? 'Ambulance is en route. ETA updating.' :
      chatMsg.toLowerCase().includes('pain') ? 'Paramedics are aware. Keep the patient still.' :
      'Understood. Responder is on the way.';
    setTimeout(() => setChatLog(l => [...l, { from: 'responder', text: reply }]), 800);
    setChatMsg('');
  }

  if (phase === 'cancelled') {
    return (
      <div style={{ height:'100vh',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',background:'var(--xt-bg)',color:'var(--xt-text)',textAlign:'center',padding:24 }}>
        <div style={{ fontSize:48,marginBottom:16 }}>✅</div>
        <h2 style={{ fontFamily:'Syne,sans-serif',fontSize:22,marginBottom:8,fontWeight:800 }}>Request Cancelled</h2>
        <p style={{ color:'var(--xt-muted)',fontSize:14 }}>Emergency services have been stood down.</p>
      </div>
    );
  }

  if (phase === 'confirm') {
    return (
      <div style={{ height:'100vh',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',background:'#000',color:'#fff',padding:24,textAlign:'center',position:'relative' }}>
        <div style={{ position:'absolute',inset:0,background:'radial-gradient(circle at center,rgba(255,69,69,0.1) 0%,transparent 70%)',animation:'pulse-bg 2s infinite' }} />
        <div style={{ position:'relative',zIndex:10,width:'100%',maxWidth:360 }}>
          <div style={{ fontSize:64,marginBottom:24,animation:'pulse-red 1.5s infinite',display:'inline-block' }}>🚨</div>
          <h1 style={{ fontFamily:'Syne,sans-serif',fontSize:28,color:'#FF4545',letterSpacing:2,marginBottom:12,fontWeight:800 }}>SIREN MODE</h1>
          <p style={{ color:'rgba(255,255,255,0.65)',fontSize:15,marginBottom:40,lineHeight:1.6 }}>
            This will immediately dispatch Police and Medical Emergency services to your GPS location.
          </p>
          <button onClick={dispatch} disabled={loading}
            style={{ width:'100%',background:'#FF4545',color:'#fff',border:'none',padding:'20px',borderRadius:20,fontFamily:'Syne,sans-serif',fontSize:18,fontWeight:800,cursor:'pointer',marginBottom:16,boxShadow:'0 0 30px rgba(255,69,69,0.4)',animation:'pulse-red 1.5s infinite',letterSpacing:1 }}>
            {loading ? 'DISPATCHING…' : 'CONFIRM EMERGENCY'}
          </button>
          <button onClick={() => router.back()}
            style={{ background:'transparent',border:'1px solid rgba(255,255,255,0.2)',color:'rgba(255,255,255,0.5)',padding:'14px',borderRadius:16,width:'100%',cursor:'pointer',fontFamily:'Space Grotesk,sans-serif',fontSize:14 }}>
            Cancel — False Alarm
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ height:'100vh',overflow:'hidden',background:'#000',color:'#fff',position:'relative' }}>
      {/* Pulsing background */}
      <div style={{ position:'absolute',inset:0,background:'radial-gradient(circle at center,rgba(255,69,69,0.1) 0%,transparent 70%)',animation:'pulse-bg 2s infinite',zIndex:1 }} />

      <div style={{ position:'relative',zIndex:10,display:'flex',flexDirection:'column',height:'100%',padding:24 }}>
        {/* Header */}
        <div style={{ textAlign:'center',marginBottom:28 }}>
          <h1 style={{ fontFamily:'Syne,sans-serif',fontSize:28,color:'#FF4545',letterSpacing:2,fontWeight:800 }}>SIREN MODE</h1>
          <p style={{ fontSize:13,opacity:0.65,marginTop:6 }}>Police & Medical Dispatch Active</p>
        </div>

        {/* Status card */}
        <div style={{ background:'#120505',border:'2px solid #FF4545',borderRadius:24,padding:24,marginBottom:20,textAlign:'center',boxShadow:'0 0 30px rgba(255,69,69,0.2)' }}>
          <div style={{ display:'inline-block',padding:'6px 16px',background:'#FF4545',color:'#fff',borderRadius:20,fontSize:12,fontWeight:800,textTransform:'uppercase',marginBottom:14 }}>
            {eta > 0 ? 'Ambulance Dispatched' : 'Responder Arriving'}
          </div>
          <div style={{ fontFamily:'Syne,sans-serif',fontSize:52,fontWeight:800,marginBottom:8,color: eta < 30 ? '#FF4545' : '#fff' }}>
            {fmtEta(eta)}
          </div>
          <div style={{ fontSize:14,opacity:0.75 }}>Estimated time of arrival</div>
          <div style={{ fontSize:12,color:'rgba(255,255,255,0.4)',marginTop:8 }}>
            📍 {alert?.location?.address || 'Victoria Island, Lagos'}
          </div>
        </div>

        {/* Mini map */}
        <div style={{ height:160,background:'#0a0a0a',border:'1px solid rgba(255,69,69,0.2)',borderRadius:20,marginBottom:20,position:'relative',overflow:'hidden' }}>
          {/* Simulated map grid */}
          <div style={{ position:'absolute',inset:0,backgroundImage:'linear-gradient(rgba(255,69,69,0.04) 1px,transparent 1px),linear-gradient(90deg,rgba(255,69,69,0.04) 1px,transparent 1px)',backgroundSize:'30px 30px' }} />
          <div style={{ padding:'12px 16px',fontSize:11,opacity:0.4,fontWeight:700,letterSpacing:1 }}>LIVE GPS TRACKING…</div>
          {/* Responder dot */}
          <div style={{ width:12,height:12,background:'#FF4545',borderRadius:'50%',position:'absolute',top:'40%',left:'60%',boxShadow:'0 0 15px #FF4545',animation:'blink 1s infinite' }} />
          {/* User dot */}
          <div style={{ width:10,height:10,background:'#fff',borderRadius:'50%',position:'absolute',top:'60%',left:'30%',boxShadow:'0 0 10px rgba(255,255,255,0.5)' }} />
          {/* Route line */}
          <svg style={{ position:'absolute',inset:0,width:'100%',height:'100%' }}>
            <line x1="30%" y1="60%" x2="60%" y2="40%" stroke="rgba(255,69,69,0.4)" strokeWidth="2" strokeDasharray="4,4" />
          </svg>
        </div>

        {/* Chat modal */}
        {chatOpen && (
          <div style={{ position:'fixed',inset:0,background:'rgba(0,0,0,0.8)',zIndex:50,display:'flex',alignItems:'flex-end' }}>
            <div style={{ background:'#0a0505',border:'1px solid rgba(255,69,69,0.3)',borderRadius:'24px 24px 0 0',width:'100%',maxHeight:'70vh',display:'flex',flexDirection:'column' }}>
              <div style={{ padding:'20px 20px 12px',display:'flex',justifyContent:'space-between',alignItems:'center',borderBottom:'1px solid rgba(255,255,255,0.05)' }}>
                <span style={{ fontWeight:700,fontSize:15 }}>💬 Responder Chat</span>
                <button onClick={() => setChatOpen(false)} style={{ background:'none',border:'none',color:'rgba(255,255,255,0.4)',fontSize:20,cursor:'pointer' }}>×</button>
              </div>
              <div style={{ flex:1,overflowY:'auto',padding:20,display:'flex',flexDirection:'column',gap:12 }}>
                {chatLog.map((m,i) => (
                  <div key={i} style={{ display:'flex',justifyContent:m.from==='user'?'flex-end':'flex-start' }}>
                    <div style={{ background:m.from==='user'?'#FF4545':'rgba(255,255,255,0.07)',padding:'10px 14px',borderRadius:16,maxWidth:'80%',fontSize:13,lineHeight:1.5 }}>{m.text}</div>
                  </div>
                ))}
              </div>
              <div style={{ padding:16,display:'flex',gap:10,borderTop:'1px solid rgba(255,255,255,0.05)' }}>
                <input value={chatMsg} onChange={e=>setChatMsg(e.target.value)}
                  onKeyDown={e=>e.key==='Enter'&&sendChat()}
                  placeholder="Type a message…"
                  style={{ flex:1,background:'rgba(255,255,255,0.05)',border:'1px solid rgba(255,255,255,0.1)',borderRadius:12,padding:'12px 16px',color:'#fff',fontSize:14,outline:'none',fontFamily:'Space Grotesk,sans-serif' }} />
                <button onClick={sendChat} style={{ background:'#FF4545',border:'none',color:'#fff',padding:'12px 18px',borderRadius:12,fontWeight:700,cursor:'pointer',fontFamily:'Space Grotesk,sans-serif' }}>Send</button>
              </div>
            </div>
          </div>
        )}

        {/* Action grid */}
        <div style={{ display:'grid',gridTemplateColumns:'1fr 1fr',gap:14,marginTop:'auto',marginBottom:16 }}>
          {[
            { icon:'📞', label:'Call Dispatch', action: () => window.open('tel:199') },
            { icon:'📢', label:'Sound Siren', action: () => alert('🔊 Siren activated on device') },
          ].map(btn => (
            <button key={btn.label} onClick={btn.action}
              style={{ background:'#120505',border:'1px solid rgba(255,69,69,0.2)',borderRadius:20,padding:20,color:'#fff',textAlign:'center',display:'flex',flexDirection:'column',alignItems:'center',gap:10,cursor:'pointer',fontFamily:'Space Grotesk,sans-serif' }}>
              <span style={{ fontSize:28 }}>{btn.icon}</span>
              <span style={{ fontSize:13,fontWeight:700 }}>{btn.label}</span>
            </button>
          ))}
          <button onClick={() => setChatOpen(true)}
            style={{ gridColumn:'span 2',background:'#120505',border:'1px solid rgba(255,69,69,0.2)',borderRadius:20,padding:20,color:'#fff',display:'flex',alignItems:'center',justifyContent:'center',gap:12,cursor:'pointer',fontFamily:'Space Grotesk,sans-serif' }}>
            <span style={{ fontSize:24 }}>💬</span>
            <span style={{ fontSize:13,fontWeight:700 }}>Chat with Responder</span>
          </button>
        </div>

        <button onClick={cancelAlert}
          style={{ textAlign:'center',color:'rgba(255,255,255,0.35)',fontSize:12,textDecoration:'underline',padding:10,cursor:'pointer',background:'none',border:'none',fontFamily:'Space Grotesk,sans-serif' }}>
          Accidental Trigger? Cancel Request
        </button>
      </div>
    </div>
  );
}
