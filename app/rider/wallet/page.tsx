'use client';
import { useState, useEffect } from 'react';
import { Wallet, Transaction } from '@/types';

const TX_ICONS: Record<string, string> = {
  ride_payment: '🚗', top_up: '⬆️', withdrawal: '⬇️',
  escrow_hold: '🔒', escrow_release: '🔓', refund: '↩️',
};

export default function WalletPage() {
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [currency, setCurrency] = useState<'NGN' | 'USDT'>('NGN');
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<'topup' | 'withdraw' | null>(null);
  const [amount, setAmount] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [actionMsg, setActionMsg] = useState('');

  async function fetchWallet() {
    const res = await fetch('/api/wallet');
    if (res.ok) { const d = await res.json(); setWallet(d.wallet); }
    setLoading(false);
  }

  useEffect(() => { fetchWallet(); }, []);

  async function handleAction() {
    const n = parseInt(amount);
    if (!n || n < 100) { setActionMsg('Minimum amount is ₦100'); return; }
    setActionLoading(true);
    const res = await fetch('/api/wallet', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: modal, amount: n }),
    });
    const d = await res.json();
    setActionLoading(false);
    if (res.ok) { setWallet(d.wallet); setModal(null); setAmount(''); setActionMsg(''); }
    else setActionMsg(d.error || 'Action failed');
  }

  const fmt = (n: number) => `₦${Math.abs(n).toLocaleString()}`;
  const rate = 0.00065;

  if (loading) return (
    <div style={{ display:'flex',alignItems:'center',justifyContent:'center',height:'100vh',color:'var(--xt-muted)' }}>
      Loading wallet…
    </div>
  );

  return (
    <div style={{ backgroundColor:'var(--xt-bg)',minHeight:'100vh',padding:'24px 20px',paddingBottom:100 }}>
      {/* Header */}
      <div style={{ display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:24 }}>
        <h1 style={{ fontFamily:'Syne,sans-serif',fontSize:26,fontWeight:800 }}>Wallet</h1>
        <span style={{ fontSize:22 }}>🛡️</span>
      </div>

      {/* Currency toggle */}
      <div style={{ background:'var(--xt-surface)',border:'1px solid var(--xt-border)',borderRadius:20,padding:4,display:'flex',marginBottom:24 }}>
        {(['NGN','USDT'] as const).map(c => (
          <button key={c} onClick={() => setCurrency(c)}
            style={{ flex:1,padding:10,borderRadius:16,fontSize:13,fontWeight:700,cursor:'pointer',border:currency===c?'1px solid var(--xt-border)':'none',background:currency===c?'var(--xt-card)':'transparent',color:currency===c?'var(--xt-primary)':'var(--xt-muted)',display:'flex',alignItems:'center',justifyContent:'center',gap:8,fontFamily:'Space Grotesk,sans-serif' }}>
            {c === 'NGN' ? '🇳🇬 Naira' : '💳 USDT (Stable)'}
          </button>
        ))}
      </div>

      {/* Wallet card */}
      <div style={{ background:'linear-gradient(135deg,#121829 0%,#050810 100%)',border:'1px solid var(--xt-border)',borderRadius:32,padding:30,textAlign:'center',position:'relative',overflow:'hidden',marginBottom:24 }}>
        <div style={{ position:'absolute',top:'-50%',left:'-50%',width:'200%',height:'200%',background:'radial-gradient(circle,rgba(0,229,160,0.05) 0%,transparent 50%)' }} />
        <div style={{ fontSize:12,color:'var(--xt-muted)',letterSpacing:2,textTransform:'uppercase',marginBottom:8 }}>Total Available</div>
        <div style={{ fontFamily:'Syne,sans-serif',fontSize:42,fontWeight:800,marginBottom:12 }}>
          {currency === 'NGN' ? `₦${(wallet?.balance ?? 0).toLocaleString()}.00` : `${((wallet?.balance ?? 0) * rate).toFixed(2)} USDT`}
        </div>
        {(wallet?.escrowHeld ?? 0) > 0 && (
          <div style={{ background:'rgba(255,184,0,0.1)',border:'1px solid rgba(255,184,0,0.2)',padding:12,borderRadius:16,display:'flex',justifyContent:'center',alignItems:'center',gap:8,fontSize:13,color:'var(--xt-amber)',fontWeight:600 }}>
            <span>🔒</span>
            <span>{fmt(wallet!.escrowHeld)} Held in Escrow</span>
          </div>
        )}
      </div>

      {/* Actions */}
      <div style={{ display:'grid',gridTemplateColumns:'1fr 1fr',gap:12,marginBottom:30 }}>
        {[
          { label:'Top Up', icon:'+', action:'topup' as const },
          { label:'Withdraw', icon:'↑', action:'withdraw' as const },
        ].map(btn => (
          <button key={btn.action} onClick={() => setModal(btn.action)}
            style={{ background:'var(--xt-card)',border:`1px solid ${btn.action==='topup'?'var(--xt-primary)':'var(--xt-border)'}`,padding:16,borderRadius:20,color:btn.action==='topup'?'var(--xt-primary)':'#fff',fontWeight:700,display:'flex',flexDirection:'column',alignItems:'center',gap:8,cursor:'pointer',fontFamily:'Space Grotesk,sans-serif',fontSize:14 }}>
            <span style={{ fontSize:20 }}>{btn.icon}</span>
            {btn.label}
          </button>
        ))}
      </div>

      {/* Transactions */}
      <div style={{ fontSize:14,fontWeight:700,marginBottom:16,color:'var(--xt-muted)',textTransform:'uppercase',letterSpacing:1 }}>Recent Transactions</div>

      {wallet?.transactions.slice(0, 10).map((tx: Transaction) => (
        <div key={tx.id} style={{ background:'var(--xt-surface)',border:'1px solid var(--xt-border)',borderRadius:20,padding:16,display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:10 }}>
          <div style={{ display:'flex',alignItems:'center',gap:12 }}>
            <span style={{ fontSize:20 }}>{TX_ICONS[tx.type] ?? '💰'}</span>
            <div>
              <div style={{ fontSize:14,fontWeight:600,marginBottom:2 }}>{tx.description}</div>
              <div style={{ fontSize:11,color:'var(--xt-muted)' }}>
                {new Date(tx.createdAt).toLocaleDateString('en-NG',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})} · {tx.ref}
              </div>
            </div>
          </div>
          <div style={{ textAlign:'right' }}>
            <div style={{ fontWeight:700,color:tx.amount>0?'var(--xt-primary)':'#fff' }}>
              {tx.amount > 0 ? '+' : ''}{fmt(tx.amount)}
            </div>
            <div style={{ fontSize:10,padding:'2px 8px',borderRadius:10,background:'var(--xt-card)',color:tx.escrowStatus==='held'?'var(--xt-amber)':tx.status==='success'?'var(--xt-primary)':'var(--xt-muted)',display:'inline-block',marginTop:4 }}>
              {tx.escrowStatus === 'held' ? 'In Escrow' : tx.status}
            </div>
          </div>
        </div>
      ))}

      {/* Modal */}
      {modal && (
        <div style={{ position:'fixed',inset:0,background:'rgba(0,0,0,0.7)',zIndex:200,display:'flex',alignItems:'flex-end',justifyContent:'center' }}
          onClick={e => { if (e.target === e.currentTarget) { setModal(null); setAmount(''); setActionMsg(''); } }}>
          <div style={{ background:'var(--xt-surface)',border:'1px solid var(--xt-border)',borderRadius:'32px 32px 0 0',padding:32,width:'100%',maxWidth:480 }}>
            <h2 style={{ fontFamily:'Syne,sans-serif',fontSize:22,marginBottom:8,fontWeight:800 }}>
              {modal === 'topup' ? '⬆️ Top Up Wallet' : '⬇️ Withdraw Funds'}
            </h2>
            <p style={{ color:'var(--xt-muted)',fontSize:14,marginBottom:24 }}>
              {modal === 'topup' ? 'Funds are simulated — no real money involved.' : `Available: ₦${(wallet?.balance??0).toLocaleString()}`}
            </p>
            <input type="number" value={amount} onChange={e=>setAmount(e.target.value)} placeholder="Enter amount in ₦"
              style={{ width:'100%',background:'var(--xt-card)',border:'1px solid var(--xt-border)',borderRadius:16,padding:18,color:'#fff',fontSize:18,outline:'none',marginBottom:16,fontFamily:'Space Grotesk,sans-serif' }} />
            {actionMsg && <p style={{ color:'var(--xt-red)',fontSize:13,marginBottom:12 }}>{actionMsg}</p>}
            <div style={{ display:'flex',gap:12 }}>
              <button onClick={() => { setModal(null); setAmount(''); setActionMsg(''); }}
                style={{ flex:1,background:'var(--xt-card)',border:'1px solid var(--xt-border)',color:'#fff',padding:18,borderRadius:16,fontWeight:700,cursor:'pointer',fontFamily:'Space Grotesk,sans-serif' }}>Cancel</button>
              <button onClick={handleAction} disabled={actionLoading}
                style={{ flex:2,background:'var(--xt-primary)',color:'var(--xt-bg)',border:'none',padding:18,borderRadius:16,fontWeight:700,cursor:'pointer',opacity:actionLoading?0.7:1,fontFamily:'Space Grotesk,sans-serif',fontSize:16 }}>
                {actionLoading ? 'Processing…' : 'Confirm'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
