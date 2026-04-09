'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function RegisterPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [role, setRole] = useState<'rider' | 'driver' | ''>('');
  const [form, setForm] = useState({ name: '', phone: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');

    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, role }),
    });

    const data = await res.json();
    setLoading(false);

    if (!res.ok) { setError(data.error || 'Registration failed'); return; }

    router.push('/login?registered=1');
  }

  const roles = [
    { id: 'rider', icon: '🧍', title: 'Rider', desc: 'Book rides, track trips, use escrow wallet' },
    { id: 'driver', icon: '🚗', title: 'Driver / Provider', desc: 'Go online, accept trips, manage earnings' },
  ];

  return (
    <div style={{ backgroundColor:'var(--xt-bg)',minHeight:'100vh',display:'flex',alignItems:'center',justifyContent:'center',padding:24,position:'relative' }}>
      <div style={{ position:'absolute',width:300,height:300,top:'-10%',right:'-5%',background:'radial-gradient(circle,rgba(0,229,160,0.08) 0%,transparent 70%)' }} />

      <div style={{ width:'100%',maxWidth:420,background:'var(--xt-surface)',border:'1px solid var(--xt-border)',borderRadius:32,padding:'40px 28px',boxShadow:'0 25px 50px -12px rgba(0,0,0,0.5)',position:'relative',zIndex:10 }}>
        {/* Progress */}
        <div style={{ display:'flex',gap:8,marginBottom:32 }}>
          {[1,2].map(n => (
            <div key={n} style={{ flex:1,height:4,borderRadius:2,background:step>=n?'var(--xt-primary)':'var(--xt-card)',boxShadow:step>=n?'0 0 10px var(--xt-primary)':'none',transition:'0.3s' }} />
          ))}
        </div>

        <div style={{ textAlign:'center',marginBottom:32 }}>
          <div style={{ fontFamily:'Syne,sans-serif',fontSize:24,color:'var(--xt-primary)',fontWeight:800,marginBottom:8 }}>XANTCO</div>
          <h1 style={{ fontFamily:'Syne,sans-serif',fontSize:22,fontWeight:800,marginBottom:6 }}>
            {step === 1 ? 'Choose your role' : 'Create your account'}
          </h1>
          <p style={{ color:'var(--xt-muted)',fontSize:14 }}>
            {step === 1 ? 'How will you use Xantco?' : 'Fill in your details to get started'}
          </p>
        </div>

        {error && (
          <div style={{ background:'rgba(255,69,69,0.1)',border:'1px solid rgba(255,69,69,0.2)',borderRadius:12,padding:'12px 16px',marginBottom:20,fontSize:13,color:'#FF4545' }}>
            {error}
          </div>
        )}

        {step === 1 && (
          <div style={{ display:'flex',flexDirection:'column',gap:12 }}>
            {roles.map(r => (
              <div key={r.id} onClick={() => setRole(r.id as any)}
                style={{ background:role===r.id?'rgba(0,229,160,0.05)':'var(--xt-card)',border:`1px solid ${role===r.id?'var(--xt-primary)':'var(--xt-border)'}`,borderRadius:20,padding:20,cursor:'pointer',display:'flex',alignItems:'center',gap:16,transition:'0.3s' }}>
                <span style={{ fontSize:28 }}>{r.icon}</span>
                <div>
                  <div style={{ fontWeight:700,fontSize:15,marginBottom:4 }}>{r.title}</div>
                  <div style={{ color:'var(--xt-muted)',fontSize:12 }}>{r.desc}</div>
                </div>
                {role === r.id && <span style={{ marginLeft:'auto',color:'var(--xt-primary)',fontSize:18 }}>✓</span>}
              </div>
            ))}
            <button onClick={() => role && setStep(2)} disabled={!role}
              style={{ width:'100%',background:'var(--xt-primary)',color:'var(--xt-bg)',border:'none',padding:18,borderRadius:16,fontWeight:700,fontSize:16,cursor:role?'pointer':'not-allowed',opacity:role?1:0.5,marginTop:8,fontFamily:'Space Grotesk,sans-serif' }}>
              Continue →
            </button>
          </div>
        )}

        {step === 2 && (
          <form onSubmit={handleRegister}>
            {[
              { label:'Full Name',field:'name',type:'text',placeholder:'Oludare Olawale' },
              { label:'Phone Number',field:'phone',type:'tel',placeholder:'+234 000 000 0000' },
              { label:'Email Address',field:'email',type:'email',placeholder:'you@example.com' },
              { label:'Password',field:'password',type:'password',placeholder:'Min. 8 characters' },
            ].map(({ label, field, type, placeholder }) => (
              <div key={field} style={{ marginBottom:18 }}>
                <label style={{ display:'block',fontSize:12,fontWeight:600,color:'var(--xt-muted)',marginBottom:8,textTransform:'uppercase',letterSpacing:'0.05em' }}>{label}</label>
                <input type={type} value={(form as any)[field]} placeholder={placeholder}
                  onChange={e => setForm(f => ({ ...f, [field]: e.target.value }))}
                  required minLength={field==='password'?8:undefined}
                  style={{ width:'100%',background:'var(--xt-card)',border:'1px solid var(--xt-border)',borderRadius:16,padding:16,color:'#fff',fontSize:15,outline:'none',fontFamily:'Space Grotesk,sans-serif' }}
                  onFocus={e => (e.target.style.borderColor='var(--xt-primary)')}
                  onBlur={e => (e.target.style.borderColor='var(--xt-border)')}
                />
              </div>
            ))}
            <div style={{ display:'flex',gap:12,marginTop:8 }}>
              <button type="button" onClick={() => setStep(1)}
                style={{ flex:1,background:'var(--xt-card)',border:'1px solid var(--xt-border)',color:'#fff',padding:18,borderRadius:16,fontWeight:700,cursor:'pointer',fontFamily:'Space Grotesk,sans-serif' }}>
                ← Back
              </button>
              <button type="submit" disabled={loading}
                style={{ flex:2,background:'var(--xt-primary)',color:'var(--xt-bg)',border:'none',padding:18,borderRadius:16,fontWeight:700,fontSize:16,cursor:'pointer',opacity:loading?0.7:1,fontFamily:'Space Grotesk,sans-serif' }}>
                {loading ? 'Creating…' : 'Create Account'}
              </button>
            </div>
          </form>
        )}

        <div style={{ textAlign:'center',marginTop:24,fontSize:14,color:'var(--xt-muted)' }}>
          Already have an account?{' '}
          <Link href="/login" style={{ color:'var(--xt-primary)',textDecoration:'none',fontWeight:600 }}>Sign In</Link>
        </div>
      </div>
    </div>
  );
}
