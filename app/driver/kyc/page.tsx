'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

const STEPS = ['Personal Info', 'Documents', 'Diagnostics', 'Review'];

interface DocState {
  license: { uploaded: boolean; name: string };
  insurance: { uploaded: boolean; name: string };
  photo: { uploaded: boolean; name: string };
}

export default function KycPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [docs, setDocs] = useState<DocState>({
    license: { uploaded: false, name: '' },
    insurance: { uploaded: false, name: '' },
    photo: { uploaded: false, name: '' },
  });
  const [diag, setDiag] = useState({
    battery: null as number | null,
    gps: false,
    camera: false,
  });
  const [running, setRunning] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  function simulateUpload(field: keyof DocState, filename: string) {
    setDocs(d => ({ ...d, [field]: { uploaded: true, name: filename } }));
  }

  async function runDiagnostics() {
    setRunning(true);
    await new Promise(r => setTimeout(r, 800));
    setDiag(d => ({ ...d, battery: 92 }));
    await new Promise(r => setTimeout(r, 600));
    setDiag(d => ({ ...d, gps: true }));
    await new Promise(r => setTimeout(r, 600));
    setDiag(d => ({ ...d, camera: true }));
    setRunning(false);
  }

  if (submitted) {
    return (
      <div style={{ height:'100vh',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',padding:32,textAlign:'center',background:'var(--xt-bg)' }}>
        <div style={{ fontSize:56,marginBottom:20 }}>🎉</div>
        <h1 style={{ fontFamily:'Syne,sans-serif',fontSize:26,marginBottom:12,fontWeight:800 }}>Submitted for Review</h1>
        <p style={{ color:'var(--xt-muted)',fontSize:15,lineHeight:1.6,marginBottom:32 }}>
          Your documents are under review. We typically verify within 2 hours. You&apos;ll be notified once approved.
        </p>
        <button onClick={() => router.push('/driver/dashboard')}
          style={{ background:'var(--xt-primary)',color:'var(--xt-bg)',border:'none',padding:'16px 32px',borderRadius:16,fontWeight:700,cursor:'pointer',fontFamily:'Space Grotesk,sans-serif',fontSize:15 }}>
          Back to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div style={{ backgroundColor:'var(--xt-bg)',minHeight:'100vh',padding:'24px 20px',paddingBottom:120,color:'var(--xt-text)' }}>
      {/* Progress */}
      <div style={{ display:'flex',gap:8,marginBottom:32 }}>
        {STEPS.map((_, i) => (
          <div key={i} style={{ flex:1,height:4,borderRadius:2,background:step>i?'var(--xt-primary)':'var(--xt-card)',boxShadow:step>i?'0 0 8px var(--xt-primary)':'none',transition:'0.4s' }} />
        ))}
      </div>

      {/* Step 1 — Personal info */}
      {step === 1 && (
        <div style={{ animation:'fadeUp 0.4s ease' }}>
          <h1 style={{ fontFamily:'Syne,sans-serif',fontSize:26,marginBottom:8,fontWeight:800 }}>Personal Information</h1>
          <p style={{ color:'var(--xt-muted)',fontSize:14,marginBottom:28 }}>Confirm your details before uploading documents.</p>
          {[
            { label:'Full Legal Name', placeholder:'As on your ID', val:'Tobi Olawale' },
            { label:'Date of Birth', placeholder:'DD/MM/YYYY', val:'15/04/1990' },
            { label:'Phone Number', placeholder:'+234 000 000 0000', val:'+234 809 876 5432' },
            { label:'State of Residence', placeholder:'e.g. Lagos', val:'Lagos State' },
          ].map(f => (
            <div key={f.label} style={{ marginBottom:18 }}>
              <label style={{ display:'block',fontSize:12,fontWeight:600,color:'var(--xt-muted)',marginBottom:6,textTransform:'uppercase',letterSpacing:'0.05em' }}>{f.label}</label>
              <input defaultValue={f.val} placeholder={f.placeholder}
                style={{ width:'100%',background:'var(--xt-card)',border:'1px solid var(--xt-border)',borderRadius:14,padding:'14px 16px',color:'#fff',fontSize:15,outline:'none',fontFamily:'Space Grotesk,sans-serif' }}
                onFocus={e=>(e.target.style.borderColor='var(--xt-primary)')}
                onBlur={e=>(e.target.style.borderColor='var(--xt-border)')} />
            </div>
          ))}
        </div>
      )}

      {/* Step 2 — Documents */}
      {step === 2 && (
        <div style={{ animation:'fadeUp 0.4s ease' }}>
          <h1 style={{ fontFamily:'Syne,sans-serif',fontSize:26,marginBottom:8,fontWeight:800 }}>Verify Documents</h1>
          <p style={{ color:'var(--xt-muted)',fontSize:14,marginBottom:28 }}>Upload clear photos of your documents. We verify within 2 hours.</p>
          {[
            { field:'license' as const, icon:'🪪', title:"Driver's License", desc:'Front and back photos required' },
            { field:'insurance' as const, icon:'📄', title:'Vehicle Insurance', desc:'Must be valid for current year' },
            { field:'photo' as const, icon:'🤳', title:'Selfie with ID', desc:'Hold your ID next to your face' },
          ].map(doc => (
            <label key={doc.field} style={{ display:'block' }}>
              <input type="file" accept="image/*,.pdf" style={{ display:'none' }}
                onChange={e => {
                  const f = e.target.files?.[0];
                  if (f) simulateUpload(doc.field, f.name);
                }} />
              <div style={{ background:docs[doc.field].uploaded?'rgba(0,229,160,0.05)':'var(--xt-surface)',border:`2px dashed ${docs[doc.field].uploaded?'var(--xt-primary)':'var(--xt-border)'}`,borderRadius:24,padding:28,textAlign:'center',marginBottom:16,cursor:'pointer',transition:'0.3s' }}>
                <span style={{ fontSize:32,display:'block',marginBottom:12 }}>{docs[doc.field].uploaded ? '✅' : doc.icon}</span>
                <div style={{ fontSize:15,fontWeight:700,marginBottom:4 }}>{doc.title}</div>
                {docs[doc.field].uploaded
                  ? <div style={{ fontSize:12,color:'var(--xt-primary)',fontWeight:600 }}>✓ {docs[doc.field].name}</div>
                  : <div style={{ fontSize:12,color:'var(--xt-muted)' }}>{doc.desc}</div>
                }
              </div>
            </label>
          ))}
        </div>
      )}

      {/* Step 3 — Diagnostics */}
      {step === 3 && (
        <div style={{ animation:'fadeUp 0.4s ease' }}>
          <h1 style={{ fontFamily:'Syne,sans-serif',fontSize:26,marginBottom:8,fontWeight:800 }}>Device Diagnostics</h1>
          <p style={{ color:'var(--xt-muted)',fontSize:14,marginBottom:28 }}>We need to verify your device meets Xantco&apos;s safety requirements.</p>
          <div style={{ background:'var(--xt-card)',border:'1px solid var(--xt-border)',borderRadius:24,padding:24,marginBottom:24 }}>
            <div style={{ fontSize:13,fontWeight:700,color:'var(--xt-muted)',marginBottom:16,textTransform:'uppercase',letterSpacing:1 }}>Auto-Hardware Diagnostic</div>
            {[
              { icon:'📱',label:'Device Battery SOH',val:diag.battery !== null ? `Excellent (${diag.battery}%)` : null },
              { icon:'🛰️',label:'GPS Module Accuracy',val:diag.gps ? 'Passed' : null },
              { icon:'📸',label:'Face-AI Camera Link',val:diag.camera ? 'Ready' : null },
            ].map((item, i) => (
              <div key={i} style={{ display:'flex',justifyContent:'space-between',alignItems:'center',padding:'12px 0',borderBottom:i<2?'1px solid var(--xt-border)':'none' }}>
                <div style={{ display:'flex',alignItems:'center',gap:12,fontSize:14,fontWeight:500 }}>
                  <span>{item.icon}</span> {item.label}
                </div>
                <span style={{ fontSize:12,fontWeight:700,color:item.val?'var(--xt-primary)':'var(--xt-muted)' }}>
                  {item.val || (running ? '…testing' : '—')}
                </span>
              </div>
            ))}
          </div>
          {!diag.camera && (
            <button onClick={runDiagnostics} disabled={running}
              style={{ width:'100%',background:'rgba(0,229,160,0.1)',border:'1px solid rgba(0,229,160,0.2)',color:'var(--xt-primary)',padding:16,borderRadius:16,fontWeight:700,cursor:'pointer',fontFamily:'Space Grotesk,sans-serif',marginBottom:16 }}>
              {running ? '⚡ Running Diagnostics…' : '⚡ Run Diagnostics'}
            </button>
          )}
        </div>
      )}

      {/* Step 4 — Review */}
      {step === 4 && (
        <div style={{ animation:'fadeUp 0.4s ease' }}>
          <h1 style={{ fontFamily:'Syne,sans-serif',fontSize:26,marginBottom:8,fontWeight:800 }}>Review & Submit</h1>
          <p style={{ color:'var(--xt-muted)',fontSize:14,marginBottom:28 }}>Everything looks good. Submit your KYC to start earning.</p>
          {[
            { icon:'✅',label:'Personal Information',status:'Complete' },
            { icon: docs.license.uploaded?'✅':'⚠️', label:"Driver's License", status:docs.license.uploaded?'Uploaded':'Missing' },
            { icon: docs.insurance.uploaded?'✅':'⚠️', label:'Vehicle Insurance', status:docs.insurance.uploaded?'Uploaded':'Missing' },
            { icon: diag.camera?'✅':'⚠️', label:'Device Diagnostics', status:diag.camera?'Passed':'Skipped' },
          ].map(r => (
            <div key={r.label} style={{ display:'flex',justifyContent:'space-between',alignItems:'center',background:'var(--xt-surface)',border:'1px solid var(--xt-border)',borderRadius:16,padding:'14px 18px',marginBottom:10 }}>
              <div style={{ display:'flex',alignItems:'center',gap:10,fontSize:14,fontWeight:600 }}>
                <span>{r.icon}</span> {r.label}
              </div>
              <span style={{ fontSize:12,color:r.icon==='✅'?'var(--xt-primary)':'var(--xt-amber)',fontWeight:700 }}>{r.status}</span>
            </div>
          ))}
          <div style={{ background:'rgba(0,229,160,0.05)',border:'1px solid rgba(0,229,160,0.1)',borderRadius:16,padding:16,marginTop:20,fontSize:13,color:'var(--xt-muted)',lineHeight:1.5 }}>
            By submitting, you confirm that all documents are genuine and up to date. False documents will result in permanent account suspension.
          </div>
        </div>
      )}

      {/* Footer navigation */}
      <div style={{ position:'fixed',bottom:0,left:'50%',transform:'translateX(-50%)',width:'100%',maxWidth:480,background:'var(--xt-bg)',padding:'16px 20px 32px',display:'flex',gap:12,borderTop:'1px solid var(--xt-border)' }}>
        {step > 1 && (
          <button onClick={() => setStep(s => s - 1)}
            style={{ flex:1,background:'var(--xt-card)',border:'1px solid var(--xt-border)',color:'#fff',padding:18,borderRadius:16,fontWeight:700,cursor:'pointer',fontFamily:'Space Grotesk,sans-serif' }}>
            ← Back
          </button>
        )}
        <button
          onClick={() => step < 4 ? setStep(s => s + 1) : setSubmitted(true)}
          style={{ flex:2,background:'var(--xt-primary)',color:'var(--xt-bg)',border:'none',padding:18,borderRadius:16,fontWeight:700,fontSize:16,cursor:'pointer',fontFamily:'Space Grotesk,sans-serif' }}>
          {step < 4 ? (step === 1 ? 'Save & Continue' : 'Continue →') : 'Submit KYC Application'}
        </button>
      </div>
    </div>
  );
}
