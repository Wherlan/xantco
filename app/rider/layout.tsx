import RiderNav from '@/components/rider/RiderNav';
export default function RiderLayout({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ backgroundColor: 'var(--xt-bg)', minHeight: '100vh', maxWidth: 480, margin: '0 auto', position: 'relative' }}>
      {children}
      <RiderNav />
    </div>
  );
}
