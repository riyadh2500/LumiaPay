import { requireUser } from '@/components/require-user';
import AppShell from '@/components/app-shell';
import { Book, Key, Zap, Code, CheckCircle, AlertCircle, Globe, Shield, Clock, Layers } from 'lucide-react';

export const dynamic = "force-dynamic";


export const metadata = { title: 'API Documentation — LumiaPay Developer' };

const CODE_BG = '#0f1117';
const CODE_COLOR = '#e2e8f0';

function CodeBlock({ code, lang = 'bash' }: { code: string; lang?: string }) {
  return (
    <div style={{ background: CODE_BG, borderRadius: '10px', overflow: 'hidden', marginTop: '12px', marginBottom: '8px' }}>
      <div style={{ padding: '8px 16px', background: '#1a1f2e', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: '11px', color: '#64748b', fontFamily: 'DM Mono, monospace' }}>{lang}</span>
      </div>
      <pre style={{ margin: 0, padding: '16px', overflowX: 'auto', fontSize: '13px', lineHeight: '1.6', color: CODE_COLOR, fontFamily: 'DM Mono, monospace' }}>
        <code>{code}</code>
      </pre>
    </div>
  );
}

function Section({ id, title, icon, children }: { id: string; title: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div id={id} style={{ marginBottom: '48px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px', paddingBottom: '12px', borderBottom: '2px solid var(--line)' }}>
        <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'var(--mint)', color: '#1d5c3a', display: 'grid', placeItems: 'center' }}>
          {icon}
        </div>
        <h2 style={{ fontSize: '20px', fontWeight: 800, margin: 0 }}>{title}</h2>
      </div>
      {children}
    </div>
  );
}

function Param({ name, type, required, desc }: { name: string; type: string; required?: boolean; desc: string }) {
  return (
    <div style={{ display: 'flex', gap: '16px', padding: '12px 0', borderBottom: '1px solid var(--line)', alignItems: 'flex-start' }}>
      <div style={{ minWidth: '160px' }}>
        <code style={{ fontSize: '13px', fontFamily: 'DM Mono, monospace', color: '#1d5c3a', background: 'var(--mint)', padding: '2px 8px', borderRadius: '4px' }}>{name}</code>
        {required && <span style={{ marginLeft: '6px', fontSize: '10px', color: '#dc2626', fontWeight: 700, textTransform: 'uppercase' }}>required</span>}
      </div>
      <div style={{ minWidth: '80px' }}>
        <span style={{ fontSize: '12px', color: '#7c3aed', fontFamily: 'DM Mono, monospace', background: '#f3e8ff', padding: '2px 6px', borderRadius: '4px' }}>{type}</span>
      </div>
      <div style={{ fontSize: '13px', color: 'var(--muted)', lineHeight: '1.5' }}>{desc}</div>
    </div>
  );
}

function MethodBadge({ method }: { method: 'GET' | 'POST' | 'DELETE' | 'PATCH' }) {
  const colors: Record<string, { bg: string; text: string; badge: string; badgeText: string }> = {
    GET:    { bg: '#1e3a5f', text: 'white', badge: '#93c5fd', badgeText: '#1e3a5f' },
    POST:   { bg: '#1d5c3a', text: 'white', badge: '#a3e635', badgeText: '#1d5c3a' },
    DELETE: { bg: '#7f1d1d', text: 'white', badge: '#fca5a5', badgeText: '#7f1d1d' },
    PATCH:  { bg: '#4c1d95', text: 'white', badge: '#c4b5fd', badgeText: '#4c1d95' },
  };
  const c = colors[method];
  return (
    <div style={{ display: 'inline-flex', gap: '8px', alignItems: 'center', background: c.bg, color: c.text, padding: '6px 14px', borderRadius: '8px', fontSize: '13px', fontWeight: 700, fontFamily: 'DM Mono', marginBottom: '16px' }}>
      <span style={{ background: c.badge, color: c.badgeText, padding: '2px 8px', borderRadius: '4px', fontSize: '11px' }}>{method}</span>
    </div>
  );
}

export default async function DocsPage() {
  const user = await requireUser();

  return (
    <AppShell email={user.email}>
      {/* Header */}
      <div style={{ marginBottom: '32px' }}>
        <span className="eyebrow"><Book size={13} /> Documentation</span>
        <h1 className="heading">API Documentation</h1>
        <p className="subheading">Complete reference for integrating LumiaPay crypto payments into your application.</p>
      </div>

      {/* Quick Nav */}
      <div className="card" style={{ padding: '16px 20px', marginBottom: '32px', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
        {[
          { label: 'Quick Start',     href: '#quickstart' },
          { label: 'Authentication',  href: '#auth' },
          { label: 'Create Payment',  href: '#create-payment' },
          { label: 'Get Payment',     href: '#get-payment' },
          { label: 'List Payments',   href: '#list-payments' },
          { label: 'Cancel Payment',  href: '#cancel-payment' },
          { label: 'Webhooks',        href: '#webhooks' },
          { label: 'SDKs',            href: '#sdks' },
          { label: 'Networks',        href: '#networks' },
          { label: 'Rate Limits',     href: '#rate-limits' },
          { label: 'Error Codes',     href: '#errors' },
        ].map(nav => (
          <a key={nav.href} href={nav.href} style={{ fontSize: '13px', fontWeight: 600, color: 'var(--accent)', background: 'var(--paper)', padding: '6px 14px', borderRadius: '20px', textDecoration: 'none', border: '1px solid var(--line)' }}>
            {nav.label}
          </a>
        ))}
      </div>

      {/* Base URL */}
      <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '12px', padding: '16px 20px', marginBottom: '32px', display: 'flex', gap: '12px', alignItems: 'center' }}>
        <CheckCircle size={18} color="#16a34a" />
        <div>
          <div style={{ fontSize: '12px', fontWeight: 700, color: '#15803d', textTransform: 'uppercase', marginBottom: '4px' }}>Base URL</div>
          <code style={{ fontSize: '14px', fontFamily: 'DM Mono, monospace', color: '#14532d' }}>https://lumia-pay-two.vercel.app/api/v1</code>
        </div>
      </div>

      {/* ── Quick Start ── */}
      <Section id="quickstart" title="Quick Start" icon={<Zap size={16} />}>
        <p style={{ fontSize: '14px', color: 'var(--muted)', lineHeight: '1.7', marginBottom: '20px' }}>
          Get a payment running in under 5 minutes. Three steps: create an application, generate an API key, make your first payment request.
        </p>

        {/* Steps */}
        {[
          {
            step: '1',
            title: 'Create an Application',
            desc: 'Go to Applications → New Application. Choose "test" environment to start.',
            href: '/developer/applications',
            cta: 'Go to Applications →',
          },
          {
            step: '2',
            title: 'Generate an API Key',
            desc: 'Inside your application, open the Keys tab and generate a test API key. Copy it — it\'s shown only once.',
            href: '/developer/keys',
            cta: 'Go to API Keys →',
          },
          {
            step: '3',
            title: 'Create a Payment',
            desc: 'Make a POST request to /api/v1/payments. Redirect your customer to the checkout_url in the response.',
            href: null,
            cta: null,
          },
        ].map(s => (
          <div key={s.step} style={{ display: 'flex', gap: '16px', marginBottom: '20px', alignItems: 'flex-start' }}>
            <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'var(--mint)', color: '#1d5c3a', display: 'grid', placeItems: 'center', fontWeight: 800, fontSize: '14px', flexShrink: 0 }}>
              {s.step}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700, fontSize: '14px', marginBottom: '4px' }}>{s.title}</div>
              <div style={{ fontSize: '13px', color: 'var(--muted)', lineHeight: '1.6' }}>
                {s.desc}
                {s.href && <a href={s.href} style={{ color: 'var(--accent)', fontWeight: 700, marginLeft: '8px' }}>{s.cta}</a>}
              </div>
            </div>
          </div>
        ))}

        <CodeBlock lang="javascript" code={`// Step 3: Create your first payment
const res = await fetch('https://lumia-pay-two.vercel.app/api/v1/payments', {
  method: 'POST',
  headers: {
    'Authorization': 'Bearer lp_test_YOUR_KEY',
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    amount: '10.00',
    currency: 'USDC',
    label: 'Test Payment',
  }),
});

const { checkout_url } = await res.json();

// Redirect your customer here:
window.location.href = checkout_url;
// → https://lumia-pay-two.vercel.app/pay/abc123...`} />
      </Section>

      {/* ── Authentication ── */}
      <Section id="auth" title="Authentication" icon={<Key size={16} />}>
        <p style={{ fontSize: '14px', color: 'var(--muted)', lineHeight: '1.7', marginBottom: '16px' }}>
          All API requests require authentication using your API key in the <code style={{ fontFamily: 'DM Mono', background: 'var(--paper)', padding: '1px 6px', borderRadius: '4px' }}>Authorization</code> header.
        </p>
        <CodeBlock lang="http" code={`Authorization: Bearer lp_test_your_api_key_here`} />

        <div style={{ display: 'flex', gap: '12px', marginTop: '16px', marginBottom: '20px' }}>
          <div style={{ flex: 1, background: '#fef3c7', border: '1px solid #fde68a', borderRadius: '10px', padding: '14px' }}>
            <div style={{ fontWeight: 700, fontSize: '13px', marginBottom: '4px' }}>🧪 Test Keys</div>
            <div style={{ fontSize: '12px', color: '#78350f', lineHeight: '1.6' }}>
              Prefix: <code style={{ fontFamily: 'DM Mono' }}>lp_test_</code><br />
              No real blockchain transactions.<br />
              Safe for development and testing.
            </div>
          </div>
          <div style={{ flex: 1, background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '10px', padding: '14px' }}>
            <div style={{ fontWeight: 700, fontSize: '13px', marginBottom: '4px' }}>🚀 Live Keys</div>
            <div style={{ fontSize: '12px', color: '#14532d', lineHeight: '1.6' }}>
              Prefix: <code style={{ fontFamily: 'DM Mono' }}>lp_live_</code><br />
              Real on-chain USDC/EURC transactions.<br />
              Use in production only.
            </div>
          </div>
        </div>

        <div style={{ background: '#fff1f2', border: '1px solid #fecdd3', borderRadius: '10px', padding: '14px', display: 'flex', gap: '10px' }}>
          <Shield size={16} color="#dc2626" style={{ flexShrink: 0, marginTop: '1px' }} />
          <div style={{ fontSize: '13px', color: '#7f1d1d', lineHeight: '1.6' }}>
            <strong>Keep your API keys secret.</strong> Never expose them in frontend code, public repositories, or client-side JavaScript. Store them in environment variables on your server.
          </div>
        </div>
      </Section>

      {/* ── Create Payment ── */}
      <Section id="create-payment" title="Create Payment" icon={<Zap size={16} />}>
        <MethodBadge method="POST" />
        <code style={{ fontSize: '13px', fontFamily: 'DM Mono', color: 'var(--muted)', marginLeft: '8px' }}>/api/v1/payments</code>
        <p style={{ fontSize: '14px', color: 'var(--muted)', lineHeight: '1.7', margin: '12px 0 16px' }}>
          Creates a new payment request. Returns a <code style={{ fontFamily: 'DM Mono', background: 'var(--paper)', padding: '1px 6px', borderRadius: '4px' }}>checkout_url</code> that your customer opens to complete the payment on-chain. Payment links expire after <strong>1 hour</strong>.
        </p>

        <h4 style={{ fontSize: '13px', fontWeight: 700, textTransform: 'uppercase', color: 'var(--muted)', marginBottom: '8px' }}>Request Body</h4>
        <div className="card" style={{ padding: '0 16px' }}>
          <Param name="amount"   type="string" required desc='Payment amount as decimal string. Example: "10.50". Must be greater than 0.' />
          <Param name="currency" type="enum"   required desc='"USDC" or "EURC". Must match a token supported on the target network.' />
          <Param name="label"    type="string" required desc='Payment description shown to the customer on the checkout page. Max 200 characters.' />
          <Param name="metadata" type="object"           desc='Optional key-value store. Use it to attach your internal IDs like customer_id, order_id, etc. Returned in webhook payloads.' />
        </div>

        <CodeBlock lang="javascript" code={`const response = await fetch('https://lumia-pay-two.vercel.app/api/v1/payments', {
  method: 'POST',
  headers: {
    'Authorization': 'Bearer lp_test_your_key',
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    amount: '25.00',
    currency: 'USDC',
    label: 'Invoice #1234 — Pro Plan',
    metadata: {
      customer_id: 'cus_abc123',
      order_id: 'ord_456',
      plan: 'pro',
    },
  }),
});

const payment = await response.json();

// Redirect customer to checkout:
window.location.href = payment.checkout_url;`} />

        <h4 style={{ fontSize: '13px', fontWeight: 700, textTransform: 'uppercase', color: 'var(--muted)', marginBottom: '8px', marginTop: '20px' }}>Response (201 Created)</h4>
        <CodeBlock lang="json" code={`{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "amount": "25.00",
  "currency": "USDC",
  "status": "pending",
  "label": "Invoice #1234 — Pro Plan",
  "wallet_address": "0x742d35Cc6634C0532925a3b8D4C9db96590c6C87",
  "checkout_url": "https://lumia-pay-two.vercel.app/pay/550e8400-e29b-41d4-a716-446655440000",
  "expires_at": "2026-11-16T22:00:00Z",
  "created_at": "2026-11-16T21:00:00Z",
  "metadata": {
    "customer_id": "cus_abc123",
    "order_id": "ord_456"
  }
}`} />
      </Section>

      {/* ── Get Payment ── */}
      <Section id="get-payment" title="Get Payment" icon={<Code size={16} />}>
        <MethodBadge method="GET" />
        <code style={{ fontSize: '13px', fontFamily: 'DM Mono', color: 'var(--muted)', marginLeft: '8px' }}>/api/v1/payments/:id</code>
        <p style={{ fontSize: '14px', color: 'var(--muted)', lineHeight: '1.7', margin: '12px 0 16px' }}>
          Retrieve a specific payment by its ID. Use this to poll payment status, or use webhooks for real-time updates (recommended).
        </p>
        <CodeBlock lang="javascript" code={`const response = await fetch(
  'https://lumia-pay-two.vercel.app/api/v1/payments/550e8400-e29b-41d4-a716-446655440000',
  {
    headers: { 'Authorization': 'Bearer lp_test_your_key' },
  }
);
const payment = await response.json();
console.log(payment.status); // "pending" | "paid" | "expired" | ...`} />

        <h4 style={{ fontSize: '13px', fontWeight: 700, textTransform: 'uppercase', color: 'var(--muted)', marginBottom: '8px', marginTop: '20px' }}>Payment Statuses</h4>
        <div className="card" style={{ padding: '0 16px' }}>
          {[
            { status: 'pending',    color: '#f59e0b', desc: 'Payment created, waiting for customer to send funds.' },
            { status: 'detecting',  color: '#3b82f6', desc: 'Transaction spotted on the blockchain, awaiting confirmation.' },
            { status: 'paid',       color: '#16a34a', desc: 'Payment fully confirmed on-chain. Safe to fulfil the order.' },
            { status: 'expired',    color: '#6b7280', desc: 'Payment link expired after 1 hour without a confirmed transaction.' },
            { status: 'failed',     color: '#dc2626', desc: 'Payment failed or was cancelled.' },
          ].map(s => (
            <div key={s.status} style={{ display: 'flex', gap: '16px', padding: '10px 0', borderBottom: '1px solid var(--line)', alignItems: 'center' }}>
              <span style={{ background: s.color + '20', color: s.color, padding: '2px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: 600, minWidth: '90px', textAlign: 'center', fontFamily: 'DM Mono' }}>{s.status}</span>
              <span style={{ fontSize: '13px', color: 'var(--muted)' }}>{s.desc}</span>
            </div>
          ))}
        </div>
      </Section>

      {/* ── List Payments ── */}
      <Section id="list-payments" title="List Payments" icon={<Code size={16} />}>
        <MethodBadge method="GET" />
        <code style={{ fontSize: '13px', fontFamily: 'DM Mono', color: 'var(--muted)', marginLeft: '8px' }}>/api/v1/payments</code>
        <p style={{ fontSize: '14px', color: 'var(--muted)', lineHeight: '1.7', margin: '12px 0 16px' }}>
          Returns a paginated list of your payments, newest first. Filter by status or date range.
        </p>

        <h4 style={{ fontSize: '13px', fontWeight: 700, textTransform: 'uppercase', color: 'var(--muted)', marginBottom: '8px' }}>Query Parameters</h4>
        <div className="card" style={{ padding: '0 16px' }}>
          <Param name="status"     type="enum"   desc="Filter: pending, detecting, paid, expired, failed" />
          <Param name="currency"   type="enum"   desc="Filter by token: USDC or EURC" />
          <Param name="limit"      type="number" desc="Results per page. Default: 20, Max: 100" />
          <Param name="offset"     type="number" desc="Pagination offset. Default: 0" />
          <Param name="created_after"  type="ISO8601" desc="Only return payments created after this timestamp." />
          <Param name="created_before" type="ISO8601" desc="Only return payments created before this timestamp." />
        </div>

        <CodeBlock lang="javascript" code={`// Get last 10 paid USDC payments
const response = await fetch(
  'https://lumia-pay-two.vercel.app/api/v1/payments?status=paid&currency=USDC&limit=10',
  {
    headers: { 'Authorization': 'Bearer lp_test_your_key' },
  }
);

const { data, total, limit, offset } = await response.json();
// data     → array of payment objects
// total    → total matching payments (for pagination)
// limit    → current page size
// offset   → current offset`} />
      </Section>

      {/* ── Cancel Payment ── */}
      <Section id="cancel-payment" title="Cancel Payment" icon={<Code size={16} />}>
        <MethodBadge method="POST" />
        <code style={{ fontSize: '13px', fontFamily: 'DM Mono', color: 'var(--muted)', marginLeft: '8px' }}>/api/v1/payments/:id/cancel</code>
        <p style={{ fontSize: '14px', color: 'var(--muted)', lineHeight: '1.7', margin: '12px 0 16px' }}>
          Cancels a pending payment. Only <code style={{ fontFamily: 'DM Mono', background: 'var(--paper)', padding: '1px 6px', borderRadius: '4px' }}>pending</code> payments can be cancelled. Paid or expired payments cannot be changed.
        </p>
        <CodeBlock lang="javascript" code={`const response = await fetch(
  'https://lumia-pay-two.vercel.app/api/v1/payments/550e8400-.../cancel',
  {
    method: 'POST',
    headers: { 'Authorization': 'Bearer lp_test_your_key' },
  }
);

const { status } = await response.json();
// status → "failed" (cancelled payments move to failed state)`} />
      </Section>

      {/* ── Webhooks ── */}
      <Section id="webhooks" title="Webhooks" icon={<Zap size={16} />}>
        <p style={{ fontSize: '14px', color: 'var(--muted)', lineHeight: '1.7', marginBottom: '16px' }}>
          Webhooks push real-time payment events to your server. When a payment status changes, LumiaPay sends an HTTP POST to your configured endpoint. This is better than polling — your server reacts instantly with no wasted requests.
        </p>

        <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '10px', padding: '14px', marginBottom: '20px', display: 'flex', gap: '10px' }}>
          <CheckCircle size={16} color="#16a34a" style={{ flexShrink: 0, marginTop: '1px' }} />
          <div style={{ fontSize: '13px', color: '#14532d', lineHeight: '1.6' }}>
            Configure webhook URLs per application under <strong>Applications → Your App → Webhooks</strong>. Each application can have multiple endpoints.
          </div>
        </div>

        <h4 style={{ fontSize: '13px', fontWeight: 700, textTransform: 'uppercase', color: 'var(--muted)', marginBottom: '8px' }}>Webhook Events</h4>
        <div className="card" style={{ padding: '0 16px', marginBottom: '20px' }}>
          {[
            { event: 'payment.created',   desc: 'A new payment request was created.' },
            { event: 'payment.detecting', desc: 'Transaction detected on the blockchain, awaiting confirmation.' },
            { event: 'payment.paid',      desc: 'Payment confirmed on-chain. Safe to fulfil orders.' },
            { event: 'payment.expired',   desc: 'Payment link expired after 1 hour.' },
            { event: 'payment.failed',    desc: 'Payment failed or was cancelled.' },
          ].map(e => (
            <div key={e.event} style={{ display: 'flex', gap: '16px', padding: '10px 0', borderBottom: '1px solid var(--line)', alignItems: 'center' }}>
              <code style={{ fontSize: '12px', fontFamily: 'DM Mono', color: '#1d5c3a', background: 'var(--mint)', padding: '2px 8px', borderRadius: '4px', minWidth: '170px' }}>{e.event}</code>
              <span style={{ fontSize: '13px', color: 'var(--muted)' }}>{e.desc}</span>
            </div>
          ))}
        </div>

        <h4 style={{ fontSize: '13px', fontWeight: 700, textTransform: 'uppercase', color: 'var(--muted)', marginBottom: '8px' }}>Webhook Payload</h4>
        <CodeBlock lang="json" code={`{
  "event": "payment.paid",
  "payment": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "amount": "25.00",
    "currency": "USDC",
    "status": "paid",
    "transaction_hash": "0xabc123def456...",
    "wallet_address": "0x742d35Cc6634C0532925a3b8...",
    "metadata": { "customer_id": "cus_abc123", "order_id": "ord_456" }
  },
  "timestamp": "2026-11-16T21:30:00Z"
}`} />

        <h4 style={{ fontSize: '13px', fontWeight: 700, textTransform: 'uppercase', color: 'var(--muted)', marginBottom: '8px', marginTop: '20px' }}>Verifying Webhook Signatures</h4>
        <p style={{ fontSize: '14px', color: 'var(--muted)', lineHeight: '1.7', marginBottom: '12px' }}>
          Every webhook request includes an <code style={{ fontFamily: 'DM Mono', background: 'var(--paper)', padding: '1px 6px', borderRadius: '4px' }}>x-lumiapay-signature</code> header. Always verify this before processing the event to prevent spoofed requests.
        </p>
        <CodeBlock lang="javascript" code={`import crypto from 'crypto';

function verifyWebhook(rawBody, signature, secret) {
  const expected = crypto
    .createHmac('sha256', secret)
    .update(rawBody) // use the raw request body string, not parsed JSON
    .digest('hex');

  return crypto.timingSafeEqual(
    Buffer.from(signature, 'hex'),
    Buffer.from(expected, 'hex')
  );
}

// Express.js example:
app.post('/webhook', express.raw({ type: 'application/json' }), (req, res) => {
  const sig = req.headers['x-lumiapay-signature'];

  if (!verifyWebhook(req.body, sig, process.env.LUMIAPAY_WEBHOOK_SECRET)) {
    return res.status(401).send('Invalid signature');
  }

  const { event, payment } = JSON.parse(req.body);

  if (event === 'payment.paid') {
    // ✅ Safe to fulfil the order
    await db.orders.update(payment.metadata.order_id, { status: 'fulfilled' });
  }

  res.status(200).send('OK');
});`} />

        <h4 style={{ fontSize: '13px', fontWeight: 700, textTransform: 'uppercase', color: 'var(--muted)', marginBottom: '8px', marginTop: '20px' }}>Retry Policy</h4>
        <div className="card" style={{ padding: '0 16px' }}>
          {[
            { label: 'Timeout',   value: '10 seconds per attempt' },
            { label: 'Retries',   value: '5 attempts on failure' },
            { label: 'Backoff',   value: '1 min → 5 min → 30 min → 2 hr → 8 hr' },
            { label: 'Success',   value: 'Any 2xx response stops retries' },
          ].map(r => (
            <div key={r.label} style={{ display: 'flex', gap: '16px', padding: '10px 0', borderBottom: '1px solid var(--line)', alignItems: 'center' }}>
              <span style={{ fontSize: '13px', fontWeight: 600, minWidth: '100px' }}>{r.label}</span>
              <span style={{ fontSize: '13px', color: 'var(--muted)' }}>{r.value}</span>
            </div>
          ))}
        </div>
      </Section>

      {/* ── SDKs ── */}
      <Section id="sdks" title="SDK Examples" icon={<Code size={16} />}>
        <p style={{ fontSize: '14px', color: 'var(--muted)', lineHeight: '1.7', marginBottom: '20px' }}>
          No official SDK yet — the REST API works with any HTTP client. Here are ready-to-use examples for common languages.
        </p>

        <h4 style={{ fontSize: '13px', fontWeight: 700, textTransform: 'uppercase', color: 'var(--muted)', marginBottom: '8px' }}>Node.js / TypeScript</h4>
        <CodeBlock lang="typescript" code={`// utils/lumiapay.ts
const BASE = 'https://lumia-pay-two.vercel.app/api/v1';

export async function createPayment(opts: {
  amount: string;
  currency: 'USDC' | 'EURC';
  label: string;
  metadata?: Record<string, string>;
}) {
  const res = await fetch(\`\${BASE}/payments\`, {
    method: 'POST',
    headers: {
      'Authorization': \`Bearer \${process.env.LUMIAPAY_API_KEY}\`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(opts),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function getPayment(id: string) {
  const res = await fetch(\`\${BASE}/payments/\${id}\`, {
    headers: { 'Authorization': \`Bearer \${process.env.LUMIAPAY_API_KEY}\` },
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}`} />

        <h4 style={{ fontSize: '13px', fontWeight: 700, textTransform: 'uppercase', color: 'var(--muted)', marginBottom: '8px', marginTop: '20px' }}>Python</h4>
        <CodeBlock lang="python" code={`import os, requests

BASE = "https://lumia-pay-two.vercel.app/api/v1"
HEADERS = {
    "Authorization": f"Bearer {os.environ['LUMIAPAY_API_KEY']}",
    "Content-Type": "application/json",
}

def create_payment(amount: str, currency: str, label: str, metadata: dict = None):
    res = requests.post(f"{BASE}/payments", json={
        "amount": amount,
        "currency": currency,
        "label": label,
        "metadata": metadata or {},
    }, headers=HEADERS)
    res.raise_for_status()
    return res.json()

def get_payment(payment_id: str):
    res = requests.get(f"{BASE}/payments/{payment_id}", headers=HEADERS)
    res.raise_for_status()
    return res.json()

# Usage:
payment = create_payment("50.00", "USDC", "Order #789")
print(payment["checkout_url"])`} />

        <h4 style={{ fontSize: '13px', fontWeight: 700, textTransform: 'uppercase', color: 'var(--muted)', marginBottom: '8px', marginTop: '20px' }}>PHP</h4>
        <CodeBlock lang="php" code={`<?php
$apiKey = getenv('LUMIAPAY_API_KEY');
$base   = 'https://lumia-pay-two.vercel.app/api/v1';

function lumia_create_payment(string $amount, string $currency, string $label): array {
    global $apiKey, $base;
    $ch = curl_init("$base/payments");
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_POST           => true,
        CURLOPT_HTTPHEADER     => [
            "Authorization: Bearer $apiKey",
            "Content-Type: application/json",
        ],
        CURLOPT_POSTFIELDS => json_encode([
            'amount'   => $amount,
            'currency' => $currency,
            'label'    => $label,
        ]),
    ]);
    $body = curl_exec($ch);
    curl_close($ch);
    return json_decode($body, true);
}

$payment = lumia_create_payment('15.00', 'USDC', 'Invoice #001');
header('Location: ' . $payment['checkout_url']);`} />
      </Section>

      {/* ── Networks & Tokens ── */}
      <Section id="networks" title="Supported Networks & Tokens" icon={<Globe size={16} />}>
        <p style={{ fontSize: '14px', color: 'var(--muted)', lineHeight: '1.7', marginBottom: '16px' }}>
          LumiaPay currently settles payments on <strong>Arc Testnet</strong>. The table below shows all networks and which tokens they support.
        </p>
        <div className="card" style={{ padding: '0 16px' }}>
          {[
            { network: 'Arc Testnet',      chainId: '5042002',  usdc: true,  eurc: true,  status: 'active'  },
            { network: 'Ethereum Sepolia', chainId: '11155111', usdc: true,  eurc: true,  status: 'soon'    },
            { network: 'Base Sepolia',     chainId: '84532',    usdc: true,  eurc: true,  status: 'soon'    },
            { network: 'Arbitrum Sepolia', chainId: '421614',   usdc: true,  eurc: false, status: 'soon'    },
            { network: 'Optimism Sepolia', chainId: '11155420', usdc: true,  eurc: false, status: 'soon'    },
            { network: 'Polygon Amoy',     chainId: '80002',    usdc: true,  eurc: false, status: 'soon'    },
            { network: 'Avalanche Fuji',   chainId: '43113',    usdc: true,  eurc: true,  status: 'soon'    },
            { network: 'Monad Testnet',    chainId: '10143',    usdc: true,  eurc: false, status: 'soon'    },
            { network: 'Aptos Testnet',    chainId: '—',        usdc: true,  eurc: false, status: 'soon'    },
          ].map(n => (
            <div key={n.network} style={{ display: 'flex', gap: '16px', padding: '10px 0', borderBottom: '1px solid var(--line)', alignItems: 'center', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '13px', fontWeight: 600, minWidth: '170px' }}>{n.network}</span>
              <span style={{ fontFamily: 'DM Mono', fontSize: '11px', color: 'var(--muted)', minWidth: '90px' }}>{n.chainId}</span>
              <span style={{ fontSize: '12px', background: n.usdc ? '#dcfce7' : '#f1f5f9', color: n.usdc ? '#16a34a' : '#94a3b8', padding: '2px 8px', borderRadius: '20px', fontWeight: 600 }}>USDC {n.usdc ? '✓' : '✗'}</span>
              <span style={{ fontSize: '12px', background: n.eurc ? '#dcfce7' : '#f1f5f9', color: n.eurc ? '#16a34a' : '#94a3b8', padding: '2px 8px', borderRadius: '20px', fontWeight: 600 }}>EURC {n.eurc ? '✓' : '✗'}</span>
              <span style={{ fontSize: '11px', background: n.status === 'active' ? '#dcfce7' : '#f1f5f9', color: n.status === 'active' ? '#16a34a' : '#94a3b8', padding: '2px 8px', borderRadius: '20px', fontWeight: 700 }}>
                {n.status === 'active' ? '● Active' : '◌ Coming soon'}
              </span>
            </div>
          ))}
        </div>
      </Section>

      {/* ── Rate Limits ── */}
      <Section id="rate-limits" title="Rate Limits" icon={<Clock size={16} />}>
        <p style={{ fontSize: '14px', color: 'var(--muted)', lineHeight: '1.7', marginBottom: '16px' }}>
          Rate limits apply per API key. Exceeding a limit returns a <code style={{ fontFamily: 'DM Mono', background: 'var(--paper)', padding: '1px 6px', borderRadius: '4px' }}>429 Too Many Requests</code> response.
        </p>
        <div className="card" style={{ padding: '0 16px', marginBottom: '16px' }}>
          {[
            { endpoint: 'POST /payments',          limit: '60 requests / minute' },
            { endpoint: 'GET  /payments',           limit: '120 requests / minute' },
            { endpoint: 'GET  /payments/:id',       limit: '300 requests / minute' },
            { endpoint: 'POST /payments/:id/cancel',limit: '30 requests / minute' },
            { endpoint: 'All endpoints combined',   limit: '1,000 requests / minute' },
          ].map(r => (
            <div key={r.endpoint} style={{ display: 'flex', gap: '16px', padding: '10px 0', borderBottom: '1px solid var(--line)', alignItems: 'center' }}>
              <code style={{ fontSize: '12px', fontFamily: 'DM Mono', color: 'var(--ink)', minWidth: '250px' }}>{r.endpoint}</code>
              <span style={{ fontSize: '13px', color: 'var(--muted)' }}>{r.limit}</span>
            </div>
          ))}
        </div>
        <p style={{ fontSize: '13px', color: 'var(--muted)', lineHeight: '1.6' }}>
          Rate limit headers are included in every response: <code style={{ fontFamily: 'DM Mono', background: 'var(--paper)', padding: '1px 6px', borderRadius: '4px' }}>X-RateLimit-Limit</code>, <code style={{ fontFamily: 'DM Mono', background: 'var(--paper)', padding: '1px 6px', borderRadius: '4px' }}>X-RateLimit-Remaining</code>, <code style={{ fontFamily: 'DM Mono', background: 'var(--paper)', padding: '1px 6px', borderRadius: '4px' }}>X-RateLimit-Reset</code>.
        </p>
      </Section>

      {/* ── Error Codes ── */}
      <Section id="errors" title="Error Codes" icon={<AlertCircle size={16} />}>
        <div className="card" style={{ padding: '0 16px', marginBottom: '20px' }}>
          {[
            { code: '400', title: 'Bad Request',           desc: 'Invalid request body or missing required fields.' },
            { code: '401', title: 'Unauthorized',          desc: 'Missing or invalid API key.' },
            { code: '403', title: 'Forbidden',             desc: 'Your API key does not have permission for this action.' },
            { code: '404', title: 'Not Found',             desc: 'Payment ID does not exist or does not belong to your account.' },
            { code: '409', title: 'Conflict',              desc: 'Payment is already in a terminal state (paid, expired, failed).' },
            { code: '422', title: 'Unprocessable Entity',  desc: 'Request was well-formed but contains invalid values (e.g. negative amount).' },
            { code: '429', title: 'Too Many Requests',     desc: 'Rate limit exceeded. Check the X-RateLimit-Reset header.' },
            { code: '500', title: 'Internal Server Error', desc: 'Unexpected server error. Retry with exponential backoff.' },
          ].map(e => (
            <div key={e.code} style={{ display: 'flex', gap: '16px', padding: '12px 0', borderBottom: '1px solid var(--line)', alignItems: 'center' }}>
              <span style={{ fontFamily: 'DM Mono', fontWeight: 700, fontSize: '13px', color: parseInt(e.code) >= 500 ? '#dc2626' : parseInt(e.code) >= 400 ? '#d97706' : '#16a34a', minWidth: '40px' }}>{e.code}</span>
              <span style={{ fontSize: '13px', fontWeight: 600, minWidth: '170px' }}>{e.title}</span>
              <span style={{ fontSize: '13px', color: 'var(--muted)' }}>{e.desc}</span>
            </div>
          ))}
        </div>

        <h4 style={{ fontSize: '13px', fontWeight: 700, textTransform: 'uppercase', color: 'var(--muted)', marginBottom: '8px' }}>Error Response Format</h4>
        <CodeBlock lang="json" code={`{
  "error": {
    "code": "INVALID_AMOUNT",
    "message": "Amount must be a positive decimal string, e.g. \\"10.00\\"",
    "status": 400,
    "docs": "https://lumia-pay-two.vercel.app/developer/docs#errors"
  }
}`} />

        <h4 style={{ fontSize: '13px', fontWeight: 700, textTransform: 'uppercase', color: 'var(--muted)', marginBottom: '8px', marginTop: '20px' }}>Common Error Codes</h4>
        <div className="card" style={{ padding: '0 16px' }}>
          {[
            { code: 'INVALID_AMOUNT',      desc: 'amount is not a valid positive decimal string.' },
            { code: 'UNSUPPORTED_CURRENCY',desc: 'currency must be "USDC" or "EURC".' },
            { code: 'LABEL_TOO_LONG',      desc: 'label exceeds 200 characters.' },
            { code: 'PAYMENT_NOT_FOUND',   desc: 'No payment found with that ID.' },
            { code: 'ALREADY_TERMINAL',    desc: 'Cannot modify a paid, expired, or failed payment.' },
            { code: 'KEY_REVOKED',         desc: 'The API key has been revoked. Generate a new one.' },
          ].map(e => (
            <div key={e.code} style={{ display: 'flex', gap: '16px', padding: '10px 0', borderBottom: '1px solid var(--line)', alignItems: 'center' }}>
              <code style={{ fontSize: '12px', fontFamily: 'DM Mono', color: '#dc2626', background: '#fff1f2', padding: '2px 8px', borderRadius: '4px', minWidth: '210px' }}>{e.code}</code>
              <span style={{ fontSize: '13px', color: 'var(--muted)' }}>{e.desc}</span>
            </div>
          ))}
        </div>
      </Section>

    </AppShell>
  );
}
