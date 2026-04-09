'use client';
import { useState } from 'react';
import { signOut, useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';

export default function SettingsPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const [prefs, setPrefs] = useState({
    notifications: true,
    location: true,
    darkMode: true,
    fatigueMonitor: true,
  });

  function toggle(key: keyof typeof prefs) {
    setPrefs(p => ({ ...p, [key]: !p[key] }));
  }

  const preferenceItems = [
    { key: 'notifications' as const, icon: '🔔', label: 'Push Notifications' },
    { key: 'location' as const, icon: '📍', label: 'Precise Location' },
    { key: 'darkMode' as const, icon: '🌓', label: 'Dark Mode' },
  ];

  const safetyItems = [
    { icon: '🛡️', label: 'P2P Escrow Protection', badge: 'ACTIVE', badgeColor: 'var(--xt-primary)' },
    { icon: '📞', label: 'Trusted Contacts', chevron: true },
    { icon: '⚖️', label: 'Terms of Service', chevron: true },
  ];

  return (
    <div style={{ backgroundColor:'var(--xt-bg)',minHeight:'100vh',padding:'24px 20px',paddingBottom:120 }}>
      {/* Header */}
      <div style={{ display:'flex',alignItems:'center',gap:16,marginBottom:32 }}>
        <button onClick={() => router.back()} style={{ background:'none',border:'none',color:'var(--xt-muted)',fontSize:24,cursor:'pointer' }}>←</button>
        <h1 style={{ fontFamily:'Syne,sans-serif',fontSize:24,fontWeight:800 }}>Settings</h1>
      </div>

      {/* Profile card */}
      <div style={{ background:'var(--xt-surface)',border:'1px solid var(--xt-border)',borderRadius:24,padding:20,display:'flex',alignItems:'center',gap:16,marginBottom:32 }}>
        <div style={{ width:60,height:60,borderRadius:20,background:'var(--xt-card)',border:'1px solid var(--xt-border)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:26 }}>👤</div>
        <div>
          <div style={{ fontWeight:700,fontSize:18,marginBottom:2 }}>{session?.user?.name || 'Xantco User'}</div>
          <div style={{ fontSize:13,color:'var(--xt-muted)' }}>Verified Member · Lagos, NG</div>
        </div>
      </div>

      {/* Preferences */}
      <div style={{ fontSize:11,color:'var(--xt-muted)',textTransform:'uppercase',letterSpacing:2,marginBottom:12,paddingLeft:8,fontWeight:700 }}>Preferences</div>
      <div style={{ background:'var(--xt-surface)',border:'1px solid var(--xt-border)',borderRadius:24,overflow:'hidden',marginBottom:32 }}>
        {preferenceItems.map(({ key, icon, label }, i) => (
          <div key={key} onClick={() => toggle(key)}
            style={{ padding:'18px 20px',display:'flex',justifyContent:'space-between',alignItems:'center',borderBottom:i<preferenceItems.length-1?'1px solid var(--xt-border)':'none',cursor:'pointer' }}>
            <div style={{ display:'flex',alignItems:'center',gap:12,fontSize:15,fontWeight:500 }}>
              <span style={{ fontSize:18,opacity:0.75 }}>{icon}</span> {label}
            </div>
            {/* Toggle switch */}
            <div style={{ width:40,height:22,background:prefs[key]?'var(--xt-primary)':'var(--xt-card)',borderRadius:11,position:'relative',border:`1px solid ${prefs[key]?'var(--xt-primary)':'var(--xt-border)'}`,transition:'0.3s',cursor:'pointer' }}>
              <div style={{ position:'absolute',top:2,left:prefs[key]?20:2,width:16,height:16,background:'#fff',borderRadius:'50%',transition:'left 0.3s' }} />
            </div>
          </div>
        ))}
      </div>

      {/* Safety & Privacy */}
      <div style={{ fontSize:11,color:'var(--xt-muted)',textTransform:'uppercase',letterSpacing:2,marginBottom:12,paddingLeft:8,fontWeight:700 }}>Safety & Privacy</div>
      <div style={{ background:'var(--xt-surface)',border:'1px solid var(--xt-border)',borderRadius:24,overflow:'hidden',marginBottom:32 }}>
        {safetyItems.map((item, i) => (
          <div key={item.label}
            style={{ padding:'18px 20px',display:'flex',justifyContent:'space-between',alignItems:'center',borderBottom:i<safetyItems.length-1?'1px solid var(--xt-border)':'none',cursor:item.chevron?'pointer':'default' }}>
            <div style={{ display:'flex',alignItems:'center',gap:12,fontSize:15,fontWeight:500 }}>
              <span style={{ fontSize:18,opacity:0.75 }}>{item.icon}</span> {item.label}
            </div>
            {item.badge && <span style={{ fontSize:12,color:item.badgeColor,fontWeight:700 }}>{item.badge}</span>}
            {item.chevron && <span style={{ opacity:0.3,fontSize:16 }}>›</span>}
          </div>
        ))}
      </div>

      {/* EmotiSense AI */}
      <div style={{ background:'linear-gradient(145deg,rgba(0,229,160,0.05),transparent)',border:'1px solid rgba(0,229,160,0.1)',borderRadius:24,padding:24,marginBottom:40 }}>
        <h4 style={{ fontFamily:'Syne,sans-serif',fontSize:16,marginBottom:8,color:'var(--xt-primary)',fontWeight:800 }}>EmotiSense AI Transparency</h4>
        <p style={{ fontSize:13,color:'var(--xt-muted)',lineHeight:1.6,marginBottom:16 }}>
          Our safety AI monitors for driver fatigue and distress signals. All biometric processing occurs locally on your device. Xantco never uploads your facial data to our servers.
        </p>
        <div style={{ display:'flex',justifyContent:'space-between',alignItems:'center' }}>
          <span style={{ fontSize:13,fontWeight:500 }}>Enable Fatigue Monitoring</span>
          <div onClick={() => toggle('fatigueMonitor')}
            style={{ width:40,height:22,background:prefs.fatigueMonitor?'var(--xt-primary)':'var(--xt-card)',borderRadius:11,position:'relative',border:`1px solid ${prefs.fatigueMonitor?'var(--xt-primary)':'var(--xt-border)'}`,transition:'0.3s',cursor:'pointer' }}>
            <div style={{ position:'absolute',top:2,left:prefs.fatigueMonitor?20:2,width:16,height:16,background:'#fff',borderRadius:'50%',transition:'left 0.3s' }} />
          </div>
        </div>
      </div>

      {/* App info */}
      <div style={{ textAlign:'center',marginBottom:24 }}>
        <div style={{ fontSize:12,color:'var(--xt-muted)' }}>Xantco Transit · v1.0.0 · Built by Nuelson Media Technologies</div>
      </div>

      {/* Sign out */}
      <button onClick={() => signOut({ callbackUrl: '/' })}
        style={{ width:'100%',padding:18,background:'transparent',border:'1px solid #FF4545',color:'#FF4545',borderRadius:16,fontWeight:700,fontFamily:'Space Grotesk,sans-serif',cursor:'pointer',fontSize:15 }}>
        Sign Out of Xantco
      </button>
    </div>
  );
}
