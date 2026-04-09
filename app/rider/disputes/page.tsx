'use client';
import { useState, useEffect } from 'react';
import { Dispute } from '@/types';

const STATUS_STYLES: Record<string, { color: string; bg: string; label: string }> = {
  open:         { color: '#4A9EFF', bg: 'rgba(74,158,255,0.1)', label: 'Open' },
  under_review: { color: '#FFB800', bg: 'rgba(255,184,0,0.1)',  label: 'Review in Progress' },
  resolved:     { color: '#00E5A0', bg: 'rgba(0,229,160,0.1)',  label: 'Resolved' },
  escalated:    { color: '#FF4545', bg: 'rgba(255,69,69,0.1)',  label: 'Escalated' },
};

export default function DisputesPage() {
  const [disputes, setDisputes] = useState<Dispute[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ description: '', amount: '', driverName: '' });
  const [submitting, setSubmitting] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);

  async function load() {
    const res = await fetch('/api/disputes');
    if (res.ok) { const d = await res.json(); setDisputes(d.disputes); }
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function submitDispute(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    const res = await fetch('/api/disputes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ description: form.description, amount: parseInt(form.amount) || 0, driverName: form.driverName }),
    });
    if (res.ok) { await load(); setShowForm(false); setForm({ description: '', amount: '', driverName: '' }); }
    setSubmitting(false);
  }

  async function addEvidence(id: string, filename: string) {
    await fetch('/api/disputes', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, evidence: [filename] }),
    });
    load();
  }

  return (
    <div style={{ backgroundColor:'var(--xt-bg)',minHeight:'100vh',padding:'24px 20px',paddingBottom:100 }}>
      {/* Header */}
      <div style={{ marginBottom:28 }}>
        <h1 style={{ fontFamily:'Syne,sans-serif',fontSize:26,fontWeight:800,marginBottom:6 }}>Dispute Center</h1>
        <p style={{ color:'var(--xt-muted)',fontSize:14 }}>Manage your escrow claims and evidence.</p>
      </div>

      {/* File new button */}
      <button onClick={() => setShowForm(true)}
        style={{ width:'100%',background:'var(--xt-primary)',color:'var(--xt-bg)',border:'none',padding:'16px',borderRadius:16,fontWeight:700,fontSize:15,cursor:'pointer',marginBottom:28,fontFamily:'Space Grotesk,sans-serif' }}>
        + File a New Dispute
      </button>

      {/* File form modal */}
      {showForm && (
        <div style={{ position:'fixed',inset:0,background:'rgba(0,0,0,0.7)',zIndex:200,display:'flex',alignItems:'flex-end' }}
          onClick={e => { if (e.target === e.currentTarget) setShowForm(false); }}>
          <div style={{ background:'var(--xt-surface)',border:'1px solid var(--xt-border)',borderRadius:'32px 32px 0 0',padding:32,width:'100%',maxWidth:480 }}>
            <h2 style={{ fontFamily:'Syne,sans-serif',fontSize:20,marginBottom:6,fontWeight:800 }}>⚖️ File a Dispute</h2>
            <p style={{ color:'var(--xt-muted)',fontSize:13,marginBottom:24 }}>Our team reviews all disputes within 15 minutes.</p>
            <form onSubmit={submitDispute}>
              {[
                { label:'Driver Name', field:'driverName', type:'text', placeholder:'e.g. Emeka Chukwu' },
                { label:'Amount in Dispute (₦)', field:'amount', type:'number', placeholder:'e.g. 1200' },
              ].map(({ label, field, type, placeholder }) => (
                <div key={field} style={{ marginBottom:16 }}>
                  <label style={{ display:'block',fontSize:12,fontWeight:600,color:'var(--xt-muted)',marginBottom:6,textTransform:'uppercase',letterSpacing:'0.05em' }}>{label}</label>
                  <input type={type} value={(form as any)[field]} placeholder={placeholder}
                    onChange={e => setForm(f => ({ ...f, [field]: e.target.value }))}
                    style={{ width:'100%',background:'var(--xt-card)',border:'1px solid var(--xt-border)',borderRadius:14,padding:'14px 16px',color:'#fff',fontSize:15,outline:'none',fontFamily:'Space Grotesk,sans-serif' }}
                    onFocus={e => (e.target.style.borderColor='var(--xt-primary)')}
                    onBlur={e => (e.target.style.borderColor='var(--xt-border)')} />
                </div>
              ))}
              <div style={{ marginBottom:20 }}>
                <label style={{ display:'block',fontSize:12,fontWeight:600,color:'var(--xt-muted)',marginBottom:6,textTransform:'uppercase',letterSpacing:'0.05em' }}>What Happened?</label>
                <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                  placeholder="Describe the issue in detail…" required rows={4}
                  style={{ width:'100%',background:'var(--xt-card)',border:'1px solid var(--xt-border)',borderRadius:14,padding:'14px 16px',color:'#fff',fontSize:14,outline:'none',fontFamily:'Space Grotesk,sans-serif',resize:'none',lineHeight:1.6 }}
                  onFocus={e => (e.target.style.borderColor='var(--xt-primary)')}
                  onBlur={e => (e.target.style.borderColor='var(--xt-border)')} />
              </div>
              <div style={{ display:'flex',gap:12 }}>
                <button type="button" onClick={() => setShowForm(false)}
                  style={{ flex:1,background:'var(--xt-card)',border:'1px solid var(--xt-border)',color:'#fff',padding:16,borderRadius:16,fontWeight:700,cursor:'pointer',fontFamily:'Space Grotesk,sans-serif' }}>Cancel</button>
                <button type="submit" disabled={submitting}
                  style={{ flex:2,background:'var(--xt-primary)',color:'var(--xt-bg)',border:'none',padding:16,borderRadius:16,fontWeight:700,cursor:'pointer',opacity:submitting?0.7:1,fontFamily:'Space Grotesk,sans-serif',fontSize:15 }}>
                  {submitting ? 'Submitting…' : 'Submit Dispute'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Disputes list */}
      {loading ? (
        <div style={{ textAlign:'center',color:'var(--xt-muted)',padding:40 }}>Loading disputes…</div>
      ) : disputes.length === 0 ? (
        <div style={{ textAlign:'center',padding:60 }}>
          <div style={{ fontSize:40,marginBottom:16 }}>✅</div>
          <p style={{ color:'var(--xt-muted)',fontSize:14 }}>No disputes on record.</p>
        </div>
      ) : (
        disputes.map(d => {
          const st = STATUS_STYLES[d.status] || STATUS_STYLES.open;
          const open = expanded === d.id;
          return (
            <div key={d.id} style={{ background:'var(--xt-surface)',border:`1px solid ${d.status==='under_review'?'rgba(255,184,0,0.25)':'var(--xt-border)'}`,borderLeft:`4px solid ${st.color}`,borderRadius:24,padding:20,marginBottom:16 }}>
              <div style={{ display:'inline-block',padding:'4px 10px',background:st.bg,color:st.color,borderRadius:8,fontSize:10,fontWeight:800,textTransform:'uppercase',marginBottom:12 }}>
                {st.label}
              </div>
              <div style={{ display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:12 }}>
                <div>
                  <h3 style={{ fontSize:15,fontWeight:700,marginBottom:4 }}>Trip Ref: {d.tripId.slice(-6).toUpperCase()}</h3>
                  <p style={{ fontSize:12,color:'var(--xt-muted)' }}>Driver: {d.driverName} · {new Date(d.createdAt).toLocaleDateString('en-NG',{day:'numeric',month:'short'})}</p>
                </div>
                <span style={{ fontSize:14,fontWeight:700,color:d.status==='resolved'?'var(--xt-muted)':'var(--xt-primary)' }}>₦{d.amount.toLocaleString()}</span>
              </div>

              <p style={{ fontSize:13,lineHeight:1.5,marginBottom:14,color:'rgba(240,244,255,0.8)' }}>{d.description}</p>

              {d.resolution && (
                <div style={{ background:'rgba(0,229,160,0.07)',border:'1px solid rgba(0,229,160,0.15)',borderRadius:12,padding:'10px 14px',marginBottom:14,fontSize:13,color:'var(--xt-primary)' }}>
                  ✓ Resolution: {d.resolution}
                </div>
              )}

              {/* Evidence section */}
              <div style={{ background:'var(--xt-card)',borderRadius:16,padding:14 }}>
                <div style={{ fontSize:11,color:'var(--xt-muted)',marginBottom:10,textTransform:'uppercase',letterSpacing:1,fontWeight:700 }}>Evidence</div>
                <div style={{ display:'flex',flexWrap:'wrap',gap:8,marginBottom:d.status!=='resolved'?12:0 }}>
                  {d.evidence.length === 0
                    ? <span style={{ fontSize:12,color:'var(--xt-muted)' }}>No files attached yet</span>
                    : d.evidence.map((f, i) => (
                      <div key={i} style={{ display:'inline-flex',alignItems:'center',gap:6,background:'rgba(255,255,255,0.05)',padding:'6px 12px',borderRadius:10,fontSize:12 }}>
                        {f.endsWith('.jpg')||f.endsWith('.png') ? '🖼️' : '📄'} {f}
                      </div>
                    ))
                  }
                </div>
                {d.status !== 'resolved' && (
                  <button onClick={() => addEvidence(d.id, `evidence_${Date.now()}.jpg`)}
                    style={{ width:'100%',background:'var(--xt-surface)',border:'1px solid var(--xt-border)',color:'#fff',padding:'12px',borderRadius:12,fontWeight:600,fontSize:13,cursor:'pointer',fontFamily:'Space Grotesk,sans-serif' }}>
                    + Add More Proof
                  </button>
                )}
              </div>
            </div>
          );
        })
      )}

      {/* Support footer */}
      <div style={{ marginTop:32,padding:24,border:'1px dashed var(--xt-border)',borderRadius:24,textAlign:'center' }}>
        <p style={{ fontSize:14,color:'var(--xt-muted)',marginBottom:16 }}>Can&apos;t find what you&apos;re looking for?</p>
        <button style={{ background:'var(--xt-primary)',color:'var(--xt-bg)',border:'none',padding:'12px 24px',borderRadius:12,fontWeight:700,cursor:'pointer',fontFamily:'Space Grotesk,sans-serif' }}>
          Chat with Xantco Agent
        </button>
      </div>
    </div>
  );
}
