'use client';
import { useState } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function LoginPage() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showBio, setShowBio] = useState(false);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    setShowBio(true);

    // Brief biometric animation delay
    await new Promise(r => setTimeout(r, 1400));

    const res = await signIn('credentials', {
      identifier, password, redirect: false,
    });

    setShowBio(false);
    setLoading(false);

    if (res?.error) {
      setError('Invalid credentials. Try the demo accounts on the home page.');
      return;
    }

    // Fetch session to get role
    const sessionRes = await fetch('/api/auth/session');
    const session = await sessionRes.json();
    const role = session?.user?.role;

    if (role === 'driver') router.push('/driver/dashboard');
    else if (role === 'logistics_admin') router.push('/logistics/dashboard');
    else router.push('/rider/dashboard');
  }

  return (
    <div style={{
      backgroundColor: 'var(--xt-bg)', color: 'var(--xt-text)',
      height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      overflow: 'hidden', position: 'relative',
    }}>
      {/* Background glows */}
      <div style={{ position:'absolute',width:300,height:300,top:'-10%',left:'-10%',background:'radial-gradient(circle,rgba(0,229,160,0.1) 0%,transparent 70%)',zIndex:0 }} />
      <div style={{ position:'absolute',width:300,height:300,bottom:'-10%',right:'-10%',background:'radial-gradient(circle,rgba(0,229,160,0.1) 0%,transparent 70%)',zIndex:0 }} />

      <div style={{
        width:'100%',maxWidth:400,padding:'40px 24px',
        background:'var(--xt-surface)',border:'1px solid var(--xt-border)',
        borderRadius:32,backdropFilter:'blur(20px)',
        boxShadow:'0 25px 50px -12px rgba(0,0,0,0.5)',
        zIndex:10,position:'relative',
      }}>
        {/* Biometric overlay */}
        {showBio && (
          <div style={{
            position:'absolute',inset:0,background:'var(--xt-surface)',borderRadius:32,
            display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',
            textAlign:'center',zIndex:20,padding:24,
          }}>
            <div style={{
              width:80,height:80,background:'rgba(0,229,160,0.1)',borderRadius:'50%',
              display:'flex',alignItems:'center',justifyContent:'center',
              fontSize:40,marginBottom:24,color:'var(--xt-primary)',
              animation:'pulse-glow 2s infinite',
            }}>👤</div>
            <h3 style={{ fontFamily:'Syne,sans-serif',fontSize:20,marginBottom:8 }}>Verifying Identity</h3>
            <p style={{ color:'var(--xt-muted)',fontSize:14 }}>Authenticating your credentials securely…</p>
          </div>
        )}

        {/* Logo */}
        <div style={{ textAlign:'center',marginBottom:40 }}>
          <div style={{ fontFamily:'Syne,sans-serif',fontSize:28,color:'var(--xt-primary)',letterSpacing:-1,fontWeight:800 }}>XANTCO</div>
        </div>

        <h1 style={{ fontFamily:'Syne,sans-serif',fontSize:24,marginBottom:8,fontWeight:800 }}>Welcome Back</h1>
        <p style={{ color:'var(--xt-muted)',fontSize:14,marginBottom:32 }}>Enter your details to access your transit dashboard.</p>

        {error && (
          <div style={{ background:'rgba(255,69,69,0.1)',border:'1px solid rgba(255,69,69,0.2)',borderRadius:12,padding:'12px 16px',marginBottom:20,fontSize:13,color:'#FF4545' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleLogin}>
          <div style={{ marginBottom:20 }}>
            <label style={{ display:'block',fontSize:12,fontWeight:600,color:'var(--xt-muted)',marginBottom:8,textTransform:'uppercase',letterSpacing:'0.05em' }}>
              Phone or Email
            </label>
            <input
              type="text" value={identifier} onChange={e => setIdentifier(e.target.value)}
              placeholder="+234 000 000 0000 or email"
              required
              style={{ width:'100%',background:'var(--xt-card)',border:'1px solid var(--xt-border)',borderRadius:16,padding:16,color:'#fff',fontSize:16,outline:'none',fontFamily:'Space Grotesk,sans-serif',transition:'border-color 0.3s' }}
              onFocus={e => (e.target.style.borderColor = 'var(--xt-primary)')}
              onBlur={e => (e.target.style.borderColor = 'var(--xt-border)')}
            />
          </div>

          <div style={{ marginBottom:20 }}>
            <label style={{ display:'block',fontSize:12,fontWeight:600,color:'var(--xt-muted)',marginBottom:8,textTransform:'uppercase',letterSpacing:'0.05em' }}>
              Password
            </label>
            <input
              type="password" value={password} onChange={e => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              style={{ width:'100%',background:'var(--xt-card)',border:'1px solid var(--xt-border)',borderRadius:16,padding:16,color:'#fff',fontSize:16,outline:'none',fontFamily:'Space Grotesk,sans-serif',transition:'border-color 0.3s' }}
              onFocus={e => (e.target.style.borderColor = 'var(--xt-primary)')}
              onBlur={e => (e.target.style.borderColor = 'var(--xt-border)')}
            />
          </div>

          <button
            type="submit" disabled={loading}
            style={{ width:'100%',background:'var(--xt-primary)',color:'var(--xt-bg)',border:'none',padding:18,borderRadius:16,fontWeight:700,fontSize:16,cursor:'pointer',marginTop:10,opacity:loading?0.7:1,fontFamily:'Space Grotesk,sans-serif' }}
          >
            {loading ? 'Verifying…' : 'Login Securely'}
          </button>
        </form>

        <div style={{ display:'flex',alignItems:'center',textAlign:'center',margin:'24px 0',color:'var(--xt-muted)',fontSize:12 }}>
          <div style={{ flex:1,height:1,background:'var(--xt-border)' }} />
          <span style={{ padding:'0 12px' }}>OR CONTINUE WITH</span>
          <div style={{ flex:1,height:1,background:'var(--xt-border)' }} />
        </div>

        <div style={{ display:'flex',gap:12 }}>
          {['Google','Apple'].map(p => (
            <button key={p} disabled
              style={{ flex:1,background:'var(--xt-card)',border:'1px solid var(--xt-border)',padding:14,borderRadius:16,color:'rgba(255,255,255,0.4)',fontSize:14,fontWeight:600,cursor:'not-allowed',fontFamily:'Space Grotesk,sans-serif' }}>
              {p} <span style={{ fontSize:10 }}>(Coming Soon)</span>
            </button>
          ))}
        </div>

        <div style={{ textAlign:'center',marginTop:32,fontSize:14 }}>
          Don&apos;t have an account?{' '}
          <Link href="/register" style={{ color:'var(--xt-primary)',textDecoration:'none',fontWeight:600 }}>Create Account</Link>
        </div>
      </div>
    </div>
  );
}
