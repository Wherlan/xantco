'use client';
import { useState, useEffect } from 'react';
import { signOut } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { Dispute } from '@/types';

const NAV = [
  { id: 'dashboard', icon: '📊', label: 'Dashboard' },
  { id: 'fleet',     icon: '🗺️', label: 'Fleet Map' },
  { id: 'escrow',    icon: '🔒', label: 'Bulk Escrow' },
  { id: 'transit',   icon: '🚌', label: 'Employee Transit' },
  { id: 'reports',   icon: '📈', label: 'Financial Reports' },
  { id: 'disputes',  icon: '⚖️', label: 'Disputes' },
];

const SEED_DELIVERIES = [
  { id:'del-001',driverName:'John Bello',type:'Keke Delivery',destination:'Ikeja, Lagos',escrowStatus:'released',value:1500 },
  { id:'del-002',driverName:'Chinwe Ade',type:'Corporate Go',destination:'Victoria Island',escrowStatus:'held',value:4200 },
  { id:'del-003',driverName:'Musa Yusuf',type:'Heavy Cargo',destination:'Apapa Wharf',escrowStatus:'released',value:12000 },
  { id:'del-004',driverName:'Amara Obi',type:'Okada Express',destination:'Surulere',escrowStatus:'held',value:800 },
  { id:'del-005',driverName:'Seun Lagos',type:'Keke Delivery',destination:'Yaba',escrowStatus:'released',value:2100 },
];

export default function LogisticsDashboard() {
  const router = useRouter();
  const [activeNav, setActiveNav] = useState('dashboard');
  const [disputes, setDisputes] = useState<Dispute[]>([]);
  const [deliveries, setDeliveries] = useState(SEED_DELIVERIES);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [resolving, setResolving] = useState<string | null>(null);
  const [fundModal, setFundModal] = useState(false);
  const [fundAmt, setFundAmt] = useState('');

  useEffect(() => {
    fetch('/api/disputes').then(r => r.json()).then(d => setDisputes(d.disputes || []));
  }, []);

  const stats = {
    active: deliveries.filter(d => d.escrowStatus === 'held').length,
    fleet: 85,
    escrowVolume: deliveries.reduce((a, b) => a + b.value, 0),
    avgTime: 24,
  };

  async function resolveDispute(id: string) {
    setResolving(id);
    await fetch('/api/disputes', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status: 'resolved', resolution: 'Reviewed by admin. Escrow released accordingly.' }),
    });
    const res = await fetch('/api/disputes');
    const d = await res.json();
    setDisputes(d.disputes || []);
    setResolving(null);
  }

  function releaseEscrow(id: string) {
    setDeliveries(prev => prev.map(d => d.id === id ? { ...d, escrowStatus: 'released' } : d));
  }

  const STATUS_COLOR: Record<string, string> = {
    released: 'var(--xt-primary)',
    held: '#FFB800',
    disputed: '#FF4545',
  };

  const DISPUTE_STATUS: Record<string, { color: string; label: string }> = {
    open:         { color: '#4A9EFF', label: 'Open' },
    under_review: { color: '#FFB800', label: 'In Review' },
    resolved:     { color: '#00E5A0', label: 'Resolved' },
    escalated:    { color: '#FF4545', label: 'Escalated' },
  };

  const sidebarContent = (
    <aside style={{ width:240,background:'var(--xt-surface)',borderRight:'1px solid var(--xt-border)',padding:'28px 16px',display:'flex',flexDirection:'column',height:'100%',minHeight:'100vh',position:'sticky',top:0 }}>
      <div style={{ fontFamily:'Syne,sans-serif',fontSize:20,color:'var(--xt-primary)',marginBottom:36,fontWeight:800,paddingLeft:8 }}>XANTCO</div>
      <div style={{ flex:1 }}>
        {NAV.map(item => (
          <button key={item.id} onClick={() => { setActiveNav(item.id); setMobileNavOpen(false); }}
            style={{ display:'flex',alignItems:'center',gap:10,width:'100%',padding:'13px 14px',borderRadius:12,cursor:'pointer',border:activeNav===item.id?'1px solid var(--xt-border)':'1px solid transparent',background:activeNav===item.id?'var(--xt-card)':'transparent',color:activeNav===item.id?'var(--xt-primary)':'var(--xt-muted)',fontSize:14,fontWeight:500,marginBottom:6,textAlign:'left',fontFamily:'Space Grotesk,sans-serif',transition:'0.2s' }}>
            <span>{item.icon}</span> {item.label}
            {item.id === 'disputes' && disputes.filter(d=>d.status!=='resolved').length > 0 && (
              <span style={{ marginLeft:'auto',background:'#FF4545',color:'#fff',fontSize:10,fontWeight:800,padding:'2px 7px',borderRadius:10 }}>
                {disputes.filter(d=>d.status!=='resolved').length}
              </span>
            )}
          </button>
        ))}
      </div>
      <button onClick={() => signOut({ callbackUrl: '/' })}
        style={{ background:'transparent',border:'1px solid rgba(255,69,69,0.3)',color:'#FF4545',padding:'12px 14px',borderRadius:12,cursor:'pointer',fontFamily:'Space Grotesk,sans-serif',fontSize:13,fontWeight:600,width:'100%',textAlign:'left' }}>
        🚪 Sign Out
      </button>
    </aside>
  );

  return (
    <div style={{ display:'flex',minHeight:'100vh',background:'var(--xt-bg)',color:'var(--xt-text)' }}>
      {/* Desktop sidebar */}
      <div style={{ display:'none' }} className="desktop-sidebar">{sidebarContent}</div>
      <style>{`@media(min-width:768px){.desktop-sidebar{display:block!important}.mobile-header{display:none!important}}`}</style>

      {/* Mobile header */}
      <div className="mobile-header" style={{ position:'fixed',top:0,left:0,right:0,zIndex:200,background:'rgba(10,15,30,0.95)',backdropFilter:'blur(15px)',borderBottom:'1px solid var(--xt-border)',padding:'16px 20px',display:'flex',justifyContent:'space-between',alignItems:'center' }}>
        <div style={{ fontFamily:'Syne,sans-serif',fontSize:18,color:'var(--xt-primary)',fontWeight:800 }}>XANTCO ADMIN</div>
        <button onClick={() => setMobileNavOpen(o=>!o)} style={{ background:'none',border:'1px solid var(--xt-border)',color:'var(--xt-text)',padding:'8px 12px',borderRadius:10,cursor:'pointer',fontSize:16 }}>☰</button>
      </div>

      {/* Mobile nav drawer */}
      {mobileNavOpen && (
        <div style={{ position:'fixed',inset:0,zIndex:300,display:'flex' }}>
          <div style={{ width:260,background:'var(--xt-surface)',borderRight:'1px solid var(--xt-border)',padding:'28px 16px',display:'flex',flexDirection:'column' }}>
            {sidebarContent}
          </div>
          <div style={{ flex:1,background:'rgba(0,0,0,0.6)' }} onClick={() => setMobileNavOpen(false)} />
        </div>
      )}

      {/* Main content */}
      <main style={{ flex:1,padding:'36px 32px',overflowY:'auto',marginTop:0 }}>
        <style>{`@media(max-width:768px){main{padding:80px 16px 32px!important}}`}</style>

        {/* ── Dashboard ── */}
        {activeNav === 'dashboard' && (
          <>
            <div style={{ display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:32 }}>
              <h1 style={{ fontFamily:'Syne,sans-serif',fontSize:26,fontWeight:800 }}>Logistics Overview</h1>
              <button onClick={() => setFundModal(true)}
                style={{ background:'var(--xt-primary)',color:'var(--xt-bg)',padding:'12px 22px',borderRadius:12,fontWeight:700,border:'none',cursor:'pointer',fontFamily:'Space Grotesk,sans-serif',fontSize:14 }}>
                + Fund Bulk Escrow
              </button>
            </div>

            {/* Stats grid */}
            <div style={{ display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(180px,1fr))',gap:18,marginBottom:36 }}>
              {[
                { label:'Active Deliveries', value:stats.active, color:'var(--xt-text)' },
                { label:'Total Fleet', value:`${stats.fleet} Units`, color:'var(--xt-text)' },
                { label:'Escrow Volume', value:`₦${(stats.escrowVolume/1000).toFixed(1)}k`, color:'var(--xt-amber)' },
                { label:'Avg. Delivery Time', value:`${stats.avgTime} mins`, color:'var(--xt-primary)' },
              ].map(s => (
                <div key={s.label} style={{ background:'var(--xt-surface)',border:'1px solid var(--xt-border)',borderRadius:20,padding:22 }}>
                  <div style={{ fontSize:12,color:'var(--xt-muted)',textTransform:'uppercase',letterSpacing:1,marginBottom:8 }}>{s.label}</div>
                  <div style={{ fontFamily:'Syne,sans-serif',fontSize:24,fontWeight:800,color:s.color }}>{s.value}</div>
                </div>
              ))}
            </div>

            {/* Deliveries table */}
            <div style={{ background:'var(--xt-surface)',border:'1px solid var(--xt-border)',borderRadius:24,overflow:'hidden' }}>
              <div style={{ padding:'20px 24px',borderBottom:'1px solid var(--xt-border)',display:'flex',justifyContent:'space-between',alignItems:'center' }}>
                <span style={{ fontWeight:700,fontSize:15 }}>Live Deliveries</span>
                <span style={{ fontSize:12,color:'var(--xt-muted)' }}>{deliveries.length} total</span>
              </div>
              <div style={{ overflowX:'auto' }}>
                <table style={{ width:'100%',borderCollapse:'collapse',textAlign:'left' }}>
                  <thead>
                    <tr>
                      {['Driver / Employee','Type','Destination','Escrow Status','Value','Action'].map(h => (
                        <th key={h} style={{ padding:'16px 20px',fontSize:11,color:'var(--xt-muted)',textTransform:'uppercase',borderBottom:'1px solid var(--xt-border)',letterSpacing:1,whiteSpace:'nowrap' }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {deliveries.map((d, i) => (
                      <tr key={d.id} style={{ borderBottom:i<deliveries.length-1?'1px solid var(--xt-border)':'none' }}>
                        <td style={{ padding:'18px 20px',fontSize:14 }}>
                          <div style={{ display:'flex',alignItems:'center',gap:10 }}>
                            <div style={{ width:32,height:32,borderRadius:8,background:'var(--xt-card)',border:'1px solid var(--xt-border)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:14 }}>👤</div>
                            <span>{d.driverName}</span>
                          </div>
                        </td>
                        <td style={{ padding:'18px 20px',fontSize:14,color:'var(--xt-muted)' }}>{d.type}</td>
                        <td style={{ padding:'18px 20px',fontSize:14 }}>{d.destination}</td>
                        <td style={{ padding:'18px 20px' }}>
                          <span style={{ padding:'4px 10px',borderRadius:8,fontSize:11,fontWeight:700,background:d.escrowStatus==='released'?'rgba(0,229,160,0.1)':'rgba(255,184,0,0.1)',color:STATUS_COLOR[d.escrowStatus] }}>
                            {d.escrowStatus === 'released' ? 'Released' : 'Held in Escrow'}
                          </span>
                        </td>
                        <td style={{ padding:'18px 20px',fontSize:14,fontWeight:600 }}>₦{d.value.toLocaleString()}</td>
                        <td style={{ padding:'18px 20px' }}>
                          {d.escrowStatus === 'held' ? (
                            <button onClick={() => releaseEscrow(d.id)}
                              style={{ background:'var(--xt-primary)',color:'var(--xt-bg)',border:'none',padding:'8px 14px',borderRadius:10,fontSize:12,fontWeight:700,cursor:'pointer',fontFamily:'Space Grotesk,sans-serif' }}>
                              Release
                            </button>
                          ) : (
                            <span style={{ fontSize:12,color:'var(--xt-muted)' }}>—</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {/* ── Fleet Map ── */}
        {activeNav === 'fleet' && (
          <>
            <h1 style={{ fontFamily:'Syne,sans-serif',fontSize:26,fontWeight:800,marginBottom:24 }}>Fleet Map</h1>
            <div style={{ background:'var(--xt-surface)',border:'1px solid var(--xt-border)',borderRadius:24,height:480,position:'relative',overflow:'hidden' }}>
              <div style={{ position:'absolute',inset:0,background:'radial-gradient(circle at center,#1a2235 0%,#050810 100%)' }} />
              <div className="map-grid" style={{ position:'absolute',inset:0 }} />
              {/* Simulated fleet dots */}
              {[
                {x:25,y:30,label:'Keke · Ikeja',color:'var(--xt-primary)'},
                {x:55,y:45,label:'Car · VI',color:'var(--xt-primary)'},
                {x:70,y:25,label:'Logistics · Lekki',color:'var(--xt-amber)'},
                {x:40,y:65,label:'Okada · Surulere',color:'var(--xt-primary)'},
                {x:80,y:55,label:'Car · Ajah',color:'#FF4545'},
                {x:15,y:55,label:'Keke · Oshodi',color:'var(--xt-primary)'},
              ].map((d,i) => (
                <div key={i} style={{ position:'absolute',left:`${d.x}%`,top:`${d.y}%`,zIndex:5 }}>
                  <div style={{ width:12,height:12,background:d.color,borderRadius:'50%',boxShadow:`0 0 12px ${d.color}`,animation:'pulse-glow 2s infinite' }} />
                  <div style={{ position:'absolute',top:16,left:'50%',transform:'translateX(-50%)',background:'rgba(10,15,30,0.9)',border:'1px solid var(--xt-border)',borderRadius:8,padding:'4px 8px',fontSize:10,whiteSpace:'nowrap',color:'#fff' }}>{d.label}</div>
                </div>
              ))}
              <div style={{ position:'absolute',bottom:16,left:16,background:'rgba(10,15,30,0.8)',border:'1px solid var(--xt-border)',borderRadius:12,padding:'10px 14px',fontSize:12 }}>
                <div style={{ marginBottom:6,fontWeight:700,color:'var(--xt-muted)',textTransform:'uppercase',letterSpacing:1,fontSize:10 }}>Legend</div>
                {[{c:'var(--xt-primary)',l:'Active'},{'c':'var(--xt-amber)',l:'Delivering'},{'c':'#FF4545',l:'SOS Active'}].map(l=>(
                  <div key={l.l} style={{ display:'flex',alignItems:'center',gap:8,marginBottom:4 }}>
                    <div style={{ width:8,height:8,borderRadius:'50%',background:l.c }} />
                    <span style={{ color:'var(--xt-muted)' }}>{l.l}</span>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {/* ── Disputes ── */}
        {activeNav === 'disputes' && (
          <>
            <h1 style={{ fontFamily:'Syne,sans-serif',fontSize:26,fontWeight:800,marginBottom:8 }}>Dispute Management</h1>
            <p style={{ color:'var(--xt-muted)',fontSize:14,marginBottom:28 }}>Review and resolve user escrow disputes.</p>
            {disputes.length === 0 ? (
              <div style={{ textAlign:'center',padding:60,color:'var(--xt-muted)' }}>No disputes to review.</div>
            ) : disputes.map(d => {
              const st = DISPUTE_STATUS[d.status] || DISPUTE_STATUS.open;
              return (
                <div key={d.id} style={{ background:'var(--xt-surface)',border:'1px solid var(--xt-border)',borderRadius:24,padding:24,marginBottom:16 }}>
                  <div style={{ display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:14 }}>
                    <div>
                      <div style={{ display:'inline-block',padding:'3px 10px',background:`${st.color}15`,color:st.color,borderRadius:8,fontSize:10,fontWeight:800,textTransform:'uppercase',marginBottom:8 }}>{st.label}</div>
                      <div style={{ fontWeight:700,fontSize:15 }}>Trip: {d.tripId.slice(-6).toUpperCase()}</div>
                      <div style={{ fontSize:12,color:'var(--xt-muted)',marginTop:4 }}>Driver: {d.driverName} · {new Date(d.createdAt).toLocaleDateString()}</div>
                    </div>
                    <div style={{ fontFamily:'Syne,sans-serif',fontSize:20,fontWeight:800,color:'var(--xt-primary)' }}>₦{d.amount.toLocaleString()}</div>
                  </div>
                  <p style={{ fontSize:13,lineHeight:1.5,color:'rgba(240,244,255,0.8)',marginBottom:16 }}>{d.description}</p>
                  {d.resolution && (
                    <div style={{ background:'rgba(0,229,160,0.07)',border:'1px solid rgba(0,229,160,0.15)',borderRadius:10,padding:'10px 14px',marginBottom:14,fontSize:13,color:'var(--xt-primary)' }}>✓ {d.resolution}</div>
                  )}
                  <div style={{ display:'flex',gap:10 }}>
                    {d.status !== 'resolved' && (
                      <button onClick={() => resolveDispute(d.id)} disabled={resolving === d.id}
                        style={{ background:'var(--xt-primary)',color:'var(--xt-bg)',border:'none',padding:'10px 20px',borderRadius:12,fontWeight:700,cursor:'pointer',fontFamily:'Space Grotesk,sans-serif',fontSize:13,opacity:resolving===d.id?0.7:1 }}>
                        {resolving === d.id ? '…' : '✓ Resolve & Release'}
                      </button>
                    )}
                    <button style={{ background:'var(--xt-card)',border:'1px solid var(--xt-border)',color:'#fff',padding:'10px 20px',borderRadius:12,fontWeight:600,cursor:'pointer',fontFamily:'Space Grotesk,sans-serif',fontSize:13 }}>
                      View Full Transcript
                    </button>
                  </div>
                </div>
              );
            })}
          </>
        )}

        {/* ── Other sections placeholder ── */}
        {['escrow','transit','reports'].includes(activeNav) && (
          <div style={{ display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',height:400,color:'var(--xt-muted)',textAlign:'center' }}>
            <div style={{ fontSize:48,marginBottom:20 }}>
              {activeNav==='escrow'?'🔒':activeNav==='transit'?'🚌':'📈'}
            </div>
            <h2 style={{ fontFamily:'Syne,sans-serif',fontSize:22,marginBottom:8,color:'var(--xt-text)',fontWeight:800 }}>
              {activeNav==='escrow'?'Bulk Escrow':activeNav==='transit'?'Employee Transit':'Financial Reports'}
            </h2>
            <p style={{ fontSize:14,maxWidth:320,lineHeight:1.6 }}>
              This module is part of the full Xantco enterprise rollout. Available in v1.1.
            </p>
          </div>
        )}
      </main>

      {/* Fund bulk escrow modal */}
      {fundModal && (
        <div style={{ position:'fixed',inset:0,background:'rgba(0,0,0,0.7)',zIndex:400,display:'flex',alignItems:'center',justifyContent:'center',padding:24 }}>
          <div style={{ background:'var(--xt-surface)',border:'1px solid var(--xt-border)',borderRadius:24,padding:32,width:'100%',maxWidth:420 }}>
            <h2 style={{ fontFamily:'Syne,sans-serif',fontSize:20,marginBottom:8,fontWeight:800 }}>+ Fund Bulk Escrow</h2>
            <p style={{ color:'var(--xt-muted)',fontSize:13,marginBottom:24 }}>Load funds into the company escrow pool for employee transit.</p>
            <input type="number" value={fundAmt} onChange={e=>setFundAmt(e.target.value)} placeholder="Enter amount in ₦"
              style={{ width:'100%',background:'var(--xt-card)',border:'1px solid var(--xt-border)',borderRadius:14,padding:16,color:'#fff',fontSize:16,outline:'none',marginBottom:20,fontFamily:'Space Grotesk,sans-serif' }} />
            <div style={{ display:'flex',gap:12 }}>
              <button onClick={() => setFundModal(false)}
                style={{ flex:1,background:'var(--xt-card)',border:'1px solid var(--xt-border)',color:'#fff',padding:16,borderRadius:14,fontWeight:700,cursor:'pointer',fontFamily:'Space Grotesk,sans-serif' }}>Cancel</button>
              <button onClick={() => { alert(`₦${parseInt(fundAmt)||0} simulated deposit to escrow pool!`); setFundModal(false); setFundAmt(''); }}
                style={{ flex:2,background:'var(--xt-primary)',color:'var(--xt-bg)',border:'none',padding:16,borderRadius:14,fontWeight:700,cursor:'pointer',fontFamily:'Space Grotesk,sans-serif',fontSize:15 }}>
                Fund Escrow
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
