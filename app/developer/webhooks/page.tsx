import { requireUser } from '@/components/require-user';
import AppShell from '@/components/app-shell';
import { createAdminClient } from '@/lib/supabase/admin';
import { Webhook, Info, CheckCircle, Layers } from 'lucide-react';

export const dynamic = "force-dynamic";


export const metadata = { title: 'Webhooks — LumiaPay Developer' };

const EVENTS = [
  { event: 'payment.created',   desc: 'A new payment request was created',      cls: 'dev-badge dev-badge-blue' },
  { event: 'payment.detecting', desc: 'Transaction detected on the blockchain',  cls: 'dev-badge dev-badge-purple' },
  { event: 'payment.paid',      desc: 'Payment confirmed successfully',           cls: 'dev-badge dev-badge-green' },
  { event: 'payment.expired',   desc: 'Payment link expired without payment',    cls: 'dev-badge dev-badge-yellow' },
  { event: 'payment.failed',    desc: 'Payment failed or was cancelled',          cls: 'dev-badge dev-badge-red' },
];

export default async function WebhooksPage() {
  const user = await requireUser();
  const admin = createAdminClient();

  const { data: applications } = await admin
    .from('applications')
    .select('id, name, environment, status')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false });

  let webhooks: any[] | null = null;
  try {
    const { data } = await admin
      .from('webhooks')
      .select('*, application:applications!inner(name, environment)')
      .eq('application.user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(50);
    webhooks = data;
  } catch {
    webhooks = null;
  }

  const totalWebhooks = webhooks?.length ?? 0;
  const activeWebhooks = (webhooks as any[])?.filter((w: any) => w.is_active || w.status === 'active').length ?? 0;
  const appCount = applications?.length ?? 0;

  const stats = [
    { label: 'Total Endpoints', value: totalWebhooks, icon: <Webhook size={18} /> },
    { label: 'Active',          value: activeWebhooks, icon: <CheckCircle size={18} /> },
    { label: 'Applications',    value: appCount,        icon: <Layers size={18} /> },
  ];

  return (
    <AppShell email={user.email}>
      <div>
        <span className="eyebrow"><Webhook size={13} /> Webhooks</span>
        <h1 className="heading">Webhook Endpoints</h1>
        <p className="subheading">Configure per-application endpoints for real-time payment events.</p>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '12px' }}>
        {stats.map(s => (
          <div key={s.label} className="card dev-stat-card">
            <div className="dev-stat-icon">{s.icon}</div>
            <div>
              <div className="dev-stat-label">{s.label}</div>
              <div className="dev-stat-value">{s.value}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Info callout */}
      <div className="dev-info-box">
        <Info size={16} style={{ color: 'var(--accent)', marginTop: '1px', flexShrink: 0 }} />
        <div style={{ fontSize: '13px', color: 'var(--ink)' }}>
          <strong>Webhooks are configured per application.</strong>
          {' '}Open any application, then go to the <strong>Webhooks</strong> tab to add or edit endpoints.
          <a href="/developer/applications" style={{ color: 'var(--accent)', fontWeight: 700, marginLeft: '8px' }}>
            Go to Applications →
          </a>
        </div>
      </div>

      {/* Endpoints list */}
      {!webhooks || webhooks.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-state-icon"><Webhook size={28} strokeWidth={1.5} /></div>
            <h4>No webhook endpoints yet</h4>
            <p>Create an application and add endpoints to receive real-time payment notifications.</p>
            <a href="/developer/applications" className="btn btn-primary" style={{ marginTop: '4px' }}>
              Go to Applications
            </a>
          </div>
        </div>
      ) : (
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '580px' }}>
              <thead>
                <tr className="dev-table-header">
                  {['Endpoint URL', 'Application', 'Environment', 'Status', 'Created'].map(h => (
                    <th
                      key={h}
                      style={{
                        padding: '11px 20px',
                        textAlign: 'left',
                        fontSize: '11px',
                        fontWeight: 700,
                        color: 'var(--muted)',
                        textTransform: 'uppercase',
                        letterSpacing: '0.05em',
                        borderBottom: '1px solid var(--line)',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {(webhooks as any[]).map((wh: any) => {
                  const isActive = wh.is_active || wh.status === 'active';
                  const env = (wh.application as any)?.environment ?? 'test';
                  return (
                    <tr key={wh.id} className="dev-table-row">
                      <td style={{ padding: '14px 20px' }}>
                        <code style={{ fontSize: '12px', fontFamily: 'DM Mono, monospace', color: 'var(--ink)' }}>
                          {wh.url || wh.endpoint_url || '—'}
                        </code>
                      </td>
                      <td style={{ padding: '14px 20px', fontSize: '13px', fontWeight: 600, color: 'var(--ink)' }}>
                        {(wh.application as any)?.name || '—'}
                      </td>
                      <td style={{ padding: '14px 20px' }}>
                        <span className={env === 'live' ? 'dev-badge dev-badge-green' : 'dev-badge dev-badge-yellow'}>
                          {env}
                        </span>
                      </td>
                      <td style={{ padding: '14px 20px' }}>
                        <span className={isActive ? 'dev-badge dev-badge-green' : 'dev-badge dev-badge-gray'}>
                          {isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td style={{ padding: '14px 20px', fontSize: '12px', color: 'var(--muted)' }}>
                        {new Date(wh.created_at).toLocaleDateString()}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Supported events */}
      <div>
        <h2 style={{ fontSize: '15px', fontWeight: 700, marginBottom: '12px', color: 'var(--ink)' }}>
          Supported Events
        </h2>
        <div className="card" style={{ padding: '0 20px' }}>
          {EVENTS.map(e => (
            <div key={e.event} className="dev-event-row">
              <span className={e.cls} style={{ fontFamily: 'DM Mono, monospace', whiteSpace: 'nowrap' }}>
                {e.event}
              </span>
              <span style={{ fontSize: '13px', color: 'var(--muted)' }}>{e.desc}</span>
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
