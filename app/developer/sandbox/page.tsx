import { requireUser } from '@/components/require-user';
import AppShell from '@/components/app-shell';
import SandboxTester from '@/components/sandbox-tester';
import { TestTube2, Shield, Zap, Clock, RefreshCw, BookOpen } from 'lucide-react';

export const dynamic = "force-dynamic";


export const metadata = { title: 'Sandbox — LumiaPay Developer' };

export default async function SandboxPage() {
  const user = await requireUser();

  return (
    <AppShell email={user.email}>
      {/* Header */}
      <div style={{ marginBottom: '24px' }}>
        <span className="eyebrow"><TestTube2 size={13} /> Developer</span>
        <h1 className="heading">Sandbox</h1>
        <p className="subheading">
          Live API tester — send real requests against your test keys with no blockchain transactions.
        </p>
      </div>

      {/* Feature pills */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '10px', marginBottom: '24px' }}>
        {[
          { icon: <Shield size={14} />,    label: 'No real funds needed',     color: '#dcfce7', text: '#15803d' },
          { icon: <Zap size={14} />,       label: 'Live API responses',       color: '#dbeafe', text: '#1d4ed8' },
          { icon: <Clock size={14} />,     label: 'Request history',          color: '#f3e8ff', text: '#7c3aed' },
          { icon: <RefreshCw size={14} />, label: 'Editable request bodies',  color: '#fef3c7', text: '#92400e' },
          { icon: <BookOpen size={14} />,  label: 'Pre-built scenarios',      color: '#fce7f3', text: '#be185d' },
        ].map(f => (
          <div key={f.label} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 14px', background: f.color, borderRadius: '10px' }}>
            <span style={{ color: f.text, flexShrink: 0 }}>{f.icon}</span>
            <span style={{ fontSize: '12px', fontWeight: 600, color: f.text }}>{f.label}</span>
          </div>
        ))}
      </div>

      {/* Interactive Tester */}
      <SandboxTester />
    </AppShell>
  );
}
