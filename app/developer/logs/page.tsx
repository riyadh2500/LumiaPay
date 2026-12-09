import { requireUser } from '@/components/require-user';
import AppShell from '@/components/app-shell';
import { createAdminClient } from '@/lib/supabase/admin';
import { FileText, Activity, CheckCircle, XCircle, Clock } from 'lucide-react';

export const dynamic = "force-dynamic";


export const metadata = { title: 'API Logs — LumiaPay Developer' };

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    paid: 'dev-badge dev-badge-green',
    pending: 'dev-badge dev-badge-yellow',
    detecting: 'dev-badge dev-badge-blue',
    expired: 'dev-badge dev-badge-red',
    failed: 'dev-badge dev-badge-red',
  };
  return (
    <span className={map[status] ?? 'dev-badge dev-badge-gray'} style={{ textTransform: 'capitalize' }}>
      {status}
    </span>
  );
}

function EnvBadge({ env }: { env: string | null }) {
  return (
    <span className={env === 'live' ? 'dev-badge dev-badge-green' : 'dev-badge dev-badge-yellow'}>
      {env ?? 'test'}
    </span>
  );
}

export default async function APILogsPage() {
  const user = await requireUser();
  const admin = createAdminClient();

  const { data: logs } = await admin
    .from('payments')
    .select('id, status, amount, currency, created_at, application_id, environment, label')
    .eq('user_id', user.id)
    .not('application_id', 'is', null)
    .order('created_at', { ascending: false })
    .limit(50);

  const { data: allApiPayments } = await admin
    .from('payments')
    .select('id, status')
    .eq('user_id', user.id)
    .not('application_id', 'is', null);

  const total = allApiPayments?.length ?? 0;
  const success = allApiPayments?.filter((p: any) => p.status === 'paid').length ?? 0;
  const pending = allApiPayments?.filter((p: any) => p.status === 'pending' || p.status === 'detecting').length ?? 0;
  const failed = allApiPayments?.filter((p: any) => p.status === 'expired' || p.status === 'failed').length ?? 0;

  const stats = [
    { label: 'Total API Calls', value: total, icon: <Activity size={18} />, extra: '' },
    { label: 'Successful', value: success, icon: <CheckCircle size={18} />, extra: total > 0 ? `${Math.round((success / total) * 100)}%` : '—' },
    { label: 'Pending', value: pending, icon: <Clock size={18} />, extra: '' },
    { label: 'Failed / Expired', value: failed, icon: <XCircle size={18} />, extra: '' },
  ];

  return (
    <AppShell email={user.email}>
      <div>
        <span className="eyebrow"><FileText size={13} /> API Logs</span>
        <h1 className="heading">API Request Logs</h1>
        <p className="subheading">All payments created via your API keys, most recent first.</p>
      </div>

      {/* Stats row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '12px' }}>
        {stats.map(s => (
          <div key={s.label} className="card dev-stat-card">
            <div className="dev-stat-icon">{s.icon}</div>
            <div>
              <div className="dev-stat-label">{s.label}</div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
                <span className="dev-stat-value">{s.value}</span>
                {s.extra && <span style={{ fontSize: '12px', color: 'var(--muted)', fontWeight: 700 }}>{s.extra}</span>}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Table card */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {!logs || logs.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon"><Activity size={28} strokeWidth={1.5} /></div>
            <h4>No API activity yet</h4>
            <p>Payments created via your API keys will appear here with full status history.</p>
            <a href="/developer/applications" className="btn btn-primary" style={{ marginTop: '4px' }}>
              Go to Applications
            </a>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '700px' }}>
              <thead>
                <tr className="dev-table-header">
                  {['Time', 'Label', 'Amount', 'Status', 'Environment', 'App ID'].map(h => (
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
                {(logs as any[]).map((log: any) => (
                  <tr key={log.id} className="dev-table-row">
                    <td style={{ padding: '13px 20px', fontSize: '12px', color: 'var(--muted)', whiteSpace: 'nowrap' }}>
                      {new Date(log.created_at).toLocaleString()}
                    </td>
                    <td style={{ padding: '13px 20px', fontSize: '13px', fontWeight: 600, color: 'var(--ink)' }}>
                      {log.label || <span style={{ color: 'var(--muted)', fontWeight: 400 }}>—</span>}
                    </td>
                    <td style={{ padding: '13px 20px', fontSize: '13px', fontFamily: 'DM Mono, monospace', fontWeight: 600, color: 'var(--ink)' }}>
                      {log.amount} <span style={{ color: 'var(--muted)', fontWeight: 500 }}>{log.currency}</span>
                    </td>
                    <td style={{ padding: '13px 20px' }}>
                      <StatusBadge status={log.status} />
                    </td>
                    <td style={{ padding: '13px 20px' }}>
                      <EnvBadge env={log.environment} />
                    </td>
                    <td style={{ padding: '13px 20px' }}>
                      <code style={{ fontSize: '11px', fontFamily: 'DM Mono, monospace', color: 'var(--muted)', background: 'var(--canvas)', padding: '3px 7px', borderRadius: '6px', border: '1px solid var(--line)' }}>
                        {log.application_id?.slice(0, 8)}…
                      </code>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {logs && logs.length > 0 && (
        <p style={{ fontSize: '12px', color: 'var(--muted)', textAlign: 'right', marginTop: '4px' }}>
          Showing {logs.length} most recent API payments
        </p>
      )}
    </AppShell>
  );
}
