import { requireUser } from '@/components/require-user';
import AppShell from '@/components/app-shell';
import { createAdminClient } from '@/lib/supabase/admin';
import { TrendingUp, BarChart3, CheckCircle, XCircle, Activity } from 'lucide-react';

export const dynamic = "force-dynamic";


export const metadata = { title: 'Usage & Analytics — LumiaPay Developer' };

function ProgressBar({ rate }: { rate: number }) {
  const cls =
    rate > 70 ? 'dev-progress-fill-green' :
    rate > 40 ? 'dev-progress-fill-yellow' :
    'dev-progress-fill-red';
  return (
    <div className="dev-progress-bar">
      <div className={cls} style={{ width: `${rate}%` }} />
    </div>
  );
}

export default async function AnalyticsPage() {
  const user = await requireUser();
  const admin = createAdminClient();

  const { data: applications } = await admin
    .from('applications')
    .select('id, name, environment')
    .eq('user_id', user.id);

  const appStats = await Promise.all(
    (applications ?? []).map(async (app: any) => {
      const { data: payments } = await admin
        .from('payments')
        .select('id, status, amount')
        .eq('application_id', app.id);

      const total = payments?.length ?? 0;
      const successful = payments?.filter((p: any) => p.status === 'completed' || p.status === 'paid').length ?? 0;
      const failed = payments?.filter((p: any) => p.status === 'failed' || p.status === 'expired').length ?? 0;
      const pending = payments?.filter((p: any) => p.status === 'pending' || p.status === 'detecting').length ?? 0;

      return {
        ...app,
        total,
        successful,
        failed,
        pending,
        successRate: total > 0 ? Math.round((successful / total) * 100) : 0,
      };
    })
  );

  return (
    <AppShell email={user.email}>
      <div>
        <span className="eyebrow"><TrendingUp size={13} /> Analytics</span>
        <h1 className="heading">Usage & Analytics</h1>
        <p className="subheading">API payment performance broken down by application.</p>
      </div>

      {!appStats || appStats.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-state-icon"><BarChart3 size={28} strokeWidth={1.5} /></div>
            <h4>No applications yet</h4>
            <p>Create an application and start making API calls to see analytics here.</p>
            <a href="/developer/applications" className="btn btn-primary" style={{ marginTop: '4px' }}>
              Create Application
            </a>
          </div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {appStats.map((app: any) => (
            <div key={app.id} className="card" style={{ padding: '24px' }}>
              {/* Header */}
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '20px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div className="dev-stat-icon" style={{ width: '42px', height: '42px' }}>
                    <BarChart3 size={20} />
                  </div>
                  <div>
                    <h3 style={{ fontSize: '16px', fontWeight: 700, margin: '0 0 5px', color: 'var(--ink)' }}>{app.name}</h3>
                    <span className={app.environment === 'live' ? 'dev-badge dev-badge-green' : 'dev-badge dev-badge-yellow'}>
                      {app.environment}
                    </span>
                  </div>
                </div>
                <a
                  href={`/developer/applications/${app.id}/analytics`}
                  style={{ fontSize: '13px', color: 'var(--accent)', fontWeight: 700, whiteSpace: 'nowrap' }}
                >
                  View details →
                </a>
              </div>

              {/* Stats grid */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '10px' }}>
                {/* Total */}
                <div style={{ padding: '16px', background: 'var(--canvas)', borderRadius: '12px', border: '1px solid var(--line)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '7px', marginBottom: '8px' }}>
                    <Activity size={14} style={{ color: 'var(--muted)' }} />
                    <span className="dev-stat-label">Total</span>
                  </div>
                  <div className="dev-stat-value">{app.total}</div>
                </div>

                {/* Successful */}
                <div style={{ padding: '16px', background: 'var(--canvas)', borderRadius: '12px', border: '1px solid var(--line)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '7px', marginBottom: '8px' }}>
                    <CheckCircle size={14} style={{ color: 'var(--muted)' }} />
                    <span className="dev-stat-label">Successful</span>
                  </div>
                  <div className="dev-stat-value" style={{ color: 'var(--ink)' }}>{app.successful}</div>
                </div>

                {/* Failed */}
                <div style={{ padding: '16px', background: 'var(--canvas)', borderRadius: '12px', border: '1px solid var(--line)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '7px', marginBottom: '8px' }}>
                    <XCircle size={14} style={{ color: 'var(--muted)' }} />
                    <span className="dev-stat-label">Failed</span>
                  </div>
                  <div className="dev-stat-value">{app.failed}</div>
                </div>

                {/* Success rate */}
                <div style={{ padding: '16px', background: 'var(--canvas)', borderRadius: '12px', border: '1px solid var(--line)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '7px', marginBottom: '8px' }}>
                    <TrendingUp size={14} style={{ color: 'var(--muted)' }} />
                    <span className="dev-stat-label">Success rate</span>
                  </div>
                  <div className="dev-stat-value">{app.successRate}%</div>
                  <ProgressBar rate={app.successRate} />
                </div>
              </div>

              {/* Warn if no calls yet */}
              {app.total === 0 && (
                <p style={{ marginTop: '16px', fontSize: '13px', color: 'var(--muted)' }}>
                  No API calls recorded yet. Use your API key to create payments.
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </AppShell>
  );
}
