import type { Metadata } from 'next';
import './globals.css';
import { WalletProvider } from '@/lib/wallet-context';

export const metadata: Metadata = {
  title: 'LumiaPay — Crypto Payment Gateway',
  description:
    'Accept USDC and EURC payments on Arc Network. No middlemen, instant settlement.',
  icons: {
    icon: '/logo.png',
    apple: '/logo.png',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <WalletProvider>
          {children}
        </WalletProvider>
      </body>
    </html>
  );
}
