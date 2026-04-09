'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const links = [
  { href: '/rider/dashboard', icon: '🗺️', label: 'Ride' },
  { href: '/rider/wallet', icon: '💳', label: 'Wallet' },
  { href: '/rider/disputes', icon: '⚖️', label: 'Disputes' },
  { href: '/rider/settings', icon: '⚙️', label: 'Settings' },
];

export default function RiderNav() {
  const path = usePathname();
  return (
    <nav style={{
      position: 'fixed', bottom: 0, left: '50%', transform: 'translateX(-50%)',
      width: '100%', maxWidth: 480,
      background: 'rgba(10,15,30,0.95)', backdropFilter: 'blur(20px)',
      borderTop: '1px solid var(--xt-border)',
      display: 'flex', padding: '12px 0 20px', zIndex: 100,
    }}>
      {links.map(l => {
        const active = path === l.href;
        return (
          <Link key={l.href} href={l.href} style={{
            flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4,
            textDecoration: 'none', color: active ? 'var(--xt-primary)' : 'var(--xt-muted)',
            fontSize: 11, fontWeight: 700, transition: '0.2s',
          }}>
            <span style={{ fontSize: 20 }}>{l.icon}</span>
            {l.label}
          </Link>
        );
      })}
    </nav>
  );
}
