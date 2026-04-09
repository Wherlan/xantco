import DriverNav from '@/components/driver/DriverNav';
export default function DriverLayout({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ backgroundColor: 'var(--xt-bg)', minHeight: '100vh', maxWidth: 480, margin: '0 auto', position: 'relative' }}>
      {children}
      <DriverNav />
    </div>
  );
}
