import Link from 'next/link';

export default function HomePage() {
  const demos = [
    { role: 'Rider', email: 'rider@xantco.demo', pw: 'demo1234' },
    { role: 'Driver', email: 'driver@xantco.demo', pw: 'demo1234' },
    { role: 'Admin', email: 'admin@xantco.demo', pw: 'demo1234' },
  ];
  return (
    <div style={{ backgroundColor: 'var(--xt-bg)', minHeight: '100vh' }}>
      <nav style={{ display:'flex',justifyContent:'space-between',alignItems:'center',padding:'24px 5%',position:'sticky',top:0,background:'rgba(5,8,16,0.85)',backdropFilter:'blur(15px)',borderBottom:'1px solid var(--xt-border)',zIndex:100 }}>
        <div style={{ fontFamily:'Syne,sans-serif',fontSize:24,color:'var(--xt-primary)',fontWeight:800 }}>XANTCO</div>
        <div style={{ display:'flex',alignItems:'center',gap:24 }}>
          <a href="#features" style={{ color:'var(--xt-text)',textDecoration:'none',fontSize:14,fontWeight:500,opacity:0.8 }}>Features</a>
          <a href="#safety" style={{ color:'var(--xt-text)',textDecoration:'none',fontSize:14,fontWeight:500,opacity:0.8 }}>Safety</a>
          <Link href="/login" style={{ background:'var(--xt-card)',color:'#fff',border:'1px solid var(--xt-border)',padding:'10px 20px',borderRadius:12,textDecoration:'none',fontSize:14,fontWeight:700 }}>Launch App</Link>
        </div>
      </nav>

      <header style={{ padding:'100px 5% 60px',textAlign:'center',maxWidth:900,margin:'0 auto' }}>
        <div style={{ display:'inline-block',padding:'4px 12px',background:'rgba(0,229,160,0.1)',color:'var(--xt-primary)',borderRadius:20,fontSize:11,fontWeight:700,textTransform:'uppercase',letterSpacing:1,marginBottom:24 }}>Next-Gen Mobility</div>
        <h1 style={{ fontFamily:'Syne,sans-serif',fontSize:'clamp(40px,8vw,72px)',lineHeight:1.1,marginBottom:24,background:'linear-gradient(180deg,#fff 0%,rgba(255,255,255,0.5) 100%)',WebkitBackgroundClip:'text',WebkitTextFillColor:'transparent' }}>Move with total<br/>peace of mind.</h1>
        <p style={{ fontSize:18,color:'var(--xt-muted)',marginBottom:40,maxWidth:600,marginInline:'auto' }}>The first transit ecosystem with P2P Escrow payments, Universal Driver modes, and 1-tap emergency dispatch.</p>
        <div style={{ display:'flex',gap:16,justifyContent:'center',flexWrap:'wrap' }}>
          <Link href="/login" style={{ background:'var(--xt-primary)',color:'var(--xt-bg)',padding:'16px 32px',borderRadius:12,fontWeight:700,textDecoration:'none',fontSize:16 }}>Get Started →</Link>
          <Link href="/login" style={{ background:'var(--xt-card)',color:'#fff',border:'1px solid var(--xt-border)',padding:'16px 32px',borderRadius:12,fontWeight:700,textDecoration:'none',fontSize:16 }}>Become a Driver</Link>
        </div>
      </header>

      <div style={{ maxWidth:760,margin:'0 auto 48px',padding:'0 5%' }}>
        <div style={{ background:'var(--xt-card)',border:'1px solid rgba(0,229,160,0.2)',borderRadius:20,padding:28,textAlign:'center' }}>
          <div style={{ color:'var(--xt-primary)',fontWeight:700,marginBottom:16,fontSize:12,textTransform:'uppercase',letterSpacing:1 }}>🚀 Demo Credentials — use any to log in</div>
          <div style={{ display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:12 }}>
            {demos.map(c=>(
              <div key={c.role} style={{ background:'var(--xt-surface)',borderRadius:12,padding:16 }}>
                <div style={{ fontWeight:700,marginBottom:6,fontSize:14 }}>{c.role}</div>
                <div style={{ fontSize:12,color:'var(--xt-muted)',marginBottom:4 }}>{c.email}</div>
                <div style={{ fontSize:12,color:'var(--xt-primary)',fontWeight:700 }}>{c.pw}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <section id="features" style={{ display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(300px,1fr))',gap:20,padding:'40px 5%',maxWidth:1200,margin:'0 auto' }}>
        {[
          { icon:'🔒',tag:'Secure Flow',tagColor:'#FFB800',tagBg:'rgba(255,184,0,0.1)',title:'Smart P2P Escrow',desc:'Funds are only released to the driver when you provide your unique OTP at the destination. No more arguments over "change".',span:true },
          { icon:'🚨',tag:null,tagColor:'',tagBg:'',title:'Siren Mode',desc:'One-tap emergency response that dispatches medical aid and security to your exact GPS coordinates in seconds.',span:false },
          { icon:'🛺',tag:null,tagColor:'',tagBg:'',title:'Universal Driver',desc:'One app for everything. Toggle between Keke, Okada, Car, or Logistics Delivery with a single swipe.',span:false },
        ].map((card,i)=>(
          <div key={i} style={{ background:'var(--xt-surface)',border:'1px solid var(--xt-border)',borderRadius:24,padding:32,gridRow:card.span?'span 2':undefined }}>
            <div style={{ fontSize:32,marginBottom:20 }}>{card.icon}</div>
            {card.tag&&<div style={{ display:'inline-block',padding:'4px 12px',background:card.tagBg,color:card.tagColor,borderRadius:20,fontSize:11,fontWeight:700,textTransform:'uppercase',marginBottom:16 }}>{card.tag}</div>}
            <h3 style={{ fontFamily:'Syne,sans-serif',marginBottom:12,fontSize:22 }}>{card.title}</h3>
            <p style={{ color:'var(--xt-muted)',fontSize:15,lineHeight:1.6 }}>{card.desc}</p>
          </div>
        ))}
        <div style={{ background:'var(--xt-surface)',border:'1px solid var(--xt-border)',borderRadius:24,padding:32,gridColumn:'span 2' }}>
          <div style={{ fontSize:32,marginBottom:20 }}>🔋</div>
          <div style={{ display:'inline-block',padding:'4px 12px',background:'rgba(0,229,160,0.1)',color:'var(--xt-primary)',borderRadius:20,fontSize:11,fontWeight:700,textTransform:'uppercase',marginBottom:16 }}>Tech-First</div>
          <h3 style={{ fontFamily:'Syne,sans-serif',marginBottom:12,fontSize:22 }}>Hardware Diagnostics</h3>
          <p style={{ color:'var(--xt-muted)',fontSize:15 }}>EmotiSense AI monitors driver fatigue and device health to ensure your ride is managed by a professional in peak condition.</p>
        </div>
      </section>

      <section id="safety" style={{ display:'flex',justifyContent:'space-around',padding:'60px 5%',background:'var(--xt-surface)',borderTop:'1px solid var(--xt-border)',textAlign:'center',flexWrap:'wrap',gap:32 }}>
        {[{v:'50k+',l:'Active Riders'},{v:'₦0',l:'Escrow Losses'},{v:'4.2m',l:'Emergency Responses'}].map(s=>(
          <div key={s.l}>
            <div style={{ fontFamily:'Syne,sans-serif',fontSize:36,color:'var(--xt-primary)',fontWeight:800 }}>{s.v}</div>
            <div style={{ fontSize:13,color:'var(--xt-muted)',textTransform:'uppercase',letterSpacing:1 }}>{s.l}</div>
          </div>
        ))}
      </section>
      <footer style={{ padding:'40px 5%',borderTop:'1px solid var(--xt-border)',textAlign:'center',color:'var(--xt-muted)',fontSize:13 }}>
        <div style={{ fontFamily:'Syne,sans-serif',fontSize:20,color:'var(--xt-primary)',marginBottom:8,fontWeight:800 }}>XANTCO</div>
        <p>© 2024 Xantco Transit. Built by Nuelson Media Technologies.</p>
      </footer>
    </div>
  );
}
