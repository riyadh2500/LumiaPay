import { requireUser } from '@/components/require-user';
import AppShell from '@/components/app-shell';
import SettingsForm from '@/components/settings-form';
import DeveloperModeToggle from '@/components/developer-mode-toggle';
import { Settings, Code2 } from 'lucide-react';
import Script from 'next/script';

export const metadata = { title: 'Settings — LumiaPay' };

export default async function SettingsPage() {
  const user = await requireUser();
  const circleAppId = process.env.NEXT_PUBLIC_CIRCLE_APP_ID;

  return (
    <AppShell email={user.email}>
      {/* Load Circle SDK if App ID is available */}
      {circleAppId && (
        <Script
          src="https://sdk.circle.com/v1/w3s-pw-sdk.umd.min.js"
          strategy="afterInteractive"
          onLoad={() => {
            if (typeof window !== 'undefined' && (window as any).Circle) {
              (window as any).Circle.configure({
                appId: circleAppId,
                environment: 'testnet'
              });
            }
          }}
        />
      )}

      <div>
        <span className="eyebrow">
          <Settings size={13} /> Settings
        </span>
        <h1 className="heading">Account settings</h1>
        <p className="subheading">
          Connect your Circle Wallet to automatically fill your payment wallet address.
        </p>
      </div>

      <SettingsForm />

      {/* Developer Mode Section */}
      <div style={{ marginTop: '32px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
          <Code2 size={13} color="var(--muted)" />
          <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Developer
          </span>
        </div>
        <DeveloperModeToggle />
      </div>
    </AppShell>
  );
}
