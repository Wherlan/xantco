import type { Metadata } from 'next';
import './globals.css';
import { SessionProvider } from '@/components/shared/SessionProvider';

export const metadata: Metadata = {
  title: 'Xantco Transit | Secure Mobility',
  description: 'P2P Escrow payments, Universal Driver modes, and 1-tap emergency dispatch.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <SessionProvider>{children}</SessionProvider>
      </body>
    </html>
  );
}
