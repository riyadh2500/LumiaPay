'use client'

import { useState, useRef } from 'react'
import { Play, Copy, Check, ChevronDown, ChevronUp, Loader2, Clock, Trash2, ExternalLink, Zap, BookOpen, RotateCcw } from 'lucide-react'

type Method = 'POST' | 'GET' | 'DELETE'

interface ApiTest {
  id: string
  name: string
  method: Method
  endpoint: string
  body?: Record<string, unknown>
  description: string
  category: 'payments' | 'webhooks' | 'keys'
}

interface HistoryEntry {
  id: string
  testId: string
  testName: string
  method: Method
  endpoint: string
  status: number
  time: number
  timestamp: Date
  data: unknown
  error?: string
}

const TESTS: ApiTest[] = [
  {
    id: 'create-usdc',
    name: 'Create USDC Payment',
    method: 'POST',
    endpoint: '/api/v1/payments',
    description: 'Create a new USDC payment request',
    category: 'payments',
    body: {
      amount: '25.00',
      currency: 'USDC',
      label: 'Invoice #1234 — Pro Plan',
      metadata: { order_id: 'ord_001', customer_id: 'cus_abc' },
    },
  },
  {
    id: 'create-eurc',
    name: 'Create EURC Payment',
    method: 'POST',
    endpoint: '/api/v1/payments',
    description: 'Create a new EURC payment request',
    category: 'payments',
    body: {
      amount: '50.00',
      currency: 'EURC',
      label: 'Subscription — Monthly',
      metadata: { plan: 'monthly', user_id: 'usr_xyz' },
    },
  },
  {
    id: 'list',
    name: 'List Payments',
    method: 'GET',
    endpoint: '/api/v1/payments?limit=5',
    description: 'Fetch your 5 most recent payments',
    category: 'payments',
  },
  {
    id: 'list-paid',
    name: 'List Paid Payments',
    method: 'GET',
    endpoint: '/api/v1/payments?status=paid&limit=10',
    description: 'Fetch only confirmed payments',
    category: 'payments',
  },
]

const SCENARIOS = [
  {
    id: 'quick-checkout',
    icon: '⚡',
    title: 'Quick Checkout',
    desc: 'Create a payment and open the checkout page.',
    steps: ['create-usdc'],
  },
  {
    id: 'create-and-cancel',
    icon: '🚫',
    title: 'Create & Cancel',
    desc: 'Create a payment then immediately cancel it.',
    steps: ['create-usdc', 'cancel'],
  },
  {
    id: 'list-and-inspect',
    icon: '🔍',
    title: 'List & Inspect',
    desc: 'List payments then fetch the latest one by ID.',
    steps: ['list', 'get'],
  },
]

export default function SandboxTester() {
  const [apiKey, setApiKey] = useState('')
  const [results, setResults] = useState<Record<string, { status: number; data: unknown; time: number; error?: string }>>({})
  const [loading, setLoading] = useState<string | null>(null)
  const [expanded, setExpanded] = useState<string | null>('create-usdc')
  const [editedBodies, setEditedBodies] = useState<Record<string, string>>({})
  const [copied, setCopied] = useState<string | null>(null)
  const [lastPaymentId, setLastPaymentId] = useState<string | null>(null)
  const [history, setHistory] = useState<HistoryEntry[]>([])
  const [activeTab, setActiveTab] = useState<'tester' | 'history' | 'scenarios'>('tester')
  const [filterCategory, setFilterCategory] = useState<'all' | 'payments' | 'webhooks' | 'keys'>('all')
  const responseRef = useRef<HTMLPreElement>(null)

  const copyText = (text: string, id: string) => {
    navigator.clipboard.writeText(text)
    setCopied(id)
    setTimeout(() => setCopied(null), 2000)
  }

  const runTest = async (test: ApiTest) => {
    if (!apiKey.trim()) {
      alert('Please enter your API key first!')
      return
    }
    setLoading(test.id)
    const start = Date.now()
    try {
      let endpoint = test.endpoint
      if (endpoint.includes(':id') && lastPaymentId) {
        endpoint = endpoint.replace(':id', lastPaymentId)
      }

      const opts: RequestInit = {
        method: test.method,
        headers: {
          Authorization: `Bearer ${apiKey.trim()}`,
          'Content-Type': 'application/json',
        },
      }

      if (test.method === 'POST' && test.body) {
        const bodyStr = editedBodies[test.id] || JSON.stringify(test.body, null, 2)
        opts.body = bodyStr
      }

      const res = await fetch(endpoint, opts)
      const data = await res.json()
      const time = Date.now() - start

      if ((test.id === 'create-usdc' || test.id === 'create-eurc') && (data as any).id) {
        setLastPaymentId((data as any).id)
      }

      const result = { status: res.status, data, time }
      setResults(prev => ({ ...prev, [test.id]: result }))
      setExpanded(test.id)

      // Add to history
      setHistory(prev => [{
        id: crypto.randomUUID(),
        testId: test.id,
        testName: test.name,
        method: test.method,
        endpoint,
        status: res.status,
        time,
        timestamp: new Date(),
        data,
      }, ...prev.slice(0, 29)])

    } catch (err: unknown) {
      const time = Date.now() - start
      const result = { status: 0, data: null, time, error: err instanceof Error ? err.message : 'Unknown error' }
      setResults(prev => ({ ...prev, [test.id]: result }))
    } finally {
      setLoading(null)
    }
  }

  const statusColor = (status: number) => {
    if (status >= 200 && status < 300) return '#16a34a'
    if (status >= 400 && status < 500) return '#d97706'
    if (status === 0) return '#dc2626'
    return '#dc2626'
  }

  const statusBg = (status: number) => {
    if (status >= 200 && status < 300) return '#dcfce7'
    if (status >= 400 && status < 500) return '#fef3c7'
    return '#fee2e2'
  }

  const allTests: ApiTest[] = [
    ...TESTS,
    ...(lastPaymentId ? [
      {
        id: 'get',
        name: 'Get Payment',
        method: 'GET' as Method,
        endpoint: `/api/v1/payments/${lastPaymentId}`,
        description: `Fetch payment ${lastPaymentId.slice(0, 8)}…`,
        category: 'payments' as const,
      },
      {
        id: 'cancel',
        name: 'Cancel Payment',
        method: 'POST' as Method,
        endpoint: `/api/v1/payments/${lastPaymentId}/cancel`,
        description: 'Cancel the payment created above',
        category: 'payments' as const,
      },
    ] : []),
  ]

  const filteredTests = filterCategory === 'all'
    ? allTests
    : allTests.filter(t => t.category === filterCategory)

  const methodStyle = (method: Method) => {
    if (method === 'GET') return { background: '#dbeafe', color: '#1d4ed8' }
    if (method === 'POST') return { background: '#dcfce7', color: '#15803d' }
    return { background: '#fee2e2', color: '#dc2626' }
  }

  const formatTime = (d: Date) => d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

      {/* API Key */}
      <div className="card" style={{ padding: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
          <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: apiKey.startsWith('lp_test_') ? '#16a34a' : apiKey ? '#d97706' : '#d1d5db' }} />
          <label style={{ fontSize: '12px', fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.4px' }}>
            {apiKey.startsWith('lp_test_') ? 'Test Key Connected' : apiKey ? 'Invalid Key Format' : 'Enter API Key'}
          </label>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <input
            type="text"
            value={apiKey}
            onChange={e => setApiKey(e.target.value)}
            placeholder="lp_test_xxxxxxxxxxxxxxxx"
            className="input"
            style={{ flex: 1, fontFamily: 'DM Mono, monospace', fontSize: '13px' }}
          />
          {apiKey && (
            <button onClick={() => copyText(apiKey, 'key')} className="btn" style={{ padding: '0 14px' }} title="Copy">
              {copied === 'key' ? <Check size={15} /> : <Copy size={15} />}
            </button>
          )}
          {apiKey && (
            <button onClick={() => { setApiKey(''); setResults({}); setLastPaymentId(null) }} className="btn" style={{ padding: '0 14px' }} title="Clear">
              <RotateCcw size={15} />
            </button>
          )}
        </div>
        <p style={{ fontSize: '12px', color: 'var(--muted)', marginTop: '8px', marginBottom: 0 }}>
          Get your key from{' '}
          <a href="/developer/applications" style={{ color: 'var(--accent)', fontWeight: 700 }}>Applications</a>
          {' '}→ Your App → <strong>Keys</strong> tab.
        </p>
      </div>

      {/* Last Payment ID chip */}
      {lastPaymentId && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 16px', background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '10px' }}>
          <Check size={14} color="#16a34a" />
          <span style={{ fontSize: '12px', color: '#15803d' }}>
            Last created payment ID:{' '}
            <code style={{ fontFamily: 'DM Mono', fontWeight: 700 }}>{lastPaymentId.slice(0, 16)}…</code>
          </span>
          <button
            onClick={() => copyText(lastPaymentId, 'pid')}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#15803d', marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', fontWeight: 600 }}
          >
            {copied === 'pid' ? <Check size={12} /> : <Copy size={12} />} Copy ID
          </button>
          <button
            onClick={() => setLastPaymentId(null)}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#6b7280', display: 'flex' }}
            title="Clear"
          >
            <Trash2 size={13} />
          </button>
        </div>
      )}

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '4px', background: 'var(--paper)', border: '1px solid var(--line)', borderRadius: '12px', padding: '4px' }}>
        {([
          { id: 'tester',    label: 'API Tester',  icon: <Play size={13} /> },
          { id: 'scenarios', label: 'Scenarios',   icon: <Zap size={13} /> },
          { id: 'history',   label: `History${history.length ? ` (${history.length})` : ''}`, icon: <Clock size={13} /> },
        ] as { id: 'tester' | 'history' | 'scenarios'; label: string; icon: React.ReactNode }[]).map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px',
              padding: '8px 12px', borderRadius: '8px', border: 'none', cursor: 'pointer',
              fontSize: '13px', fontWeight: 600, transition: 'all 0.15s',
              background: activeTab === tab.id ? 'var(--accent)' : 'transparent',
              color: activeTab === tab.id ? '#1d5c3a' : 'var(--muted)',
            }}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      {/* ── API Tester Tab ── */}
      {activeTab === 'tester' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {/* Category filter */}
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            {(['all', 'payments'] as const).map(cat => (
              <button
                key={cat}
                onClick={() => setFilterCategory(cat)}
                style={{
                  padding: '5px 14px', borderRadius: '20px', border: '1px solid var(--line)',
                  fontSize: '12px', fontWeight: 600, cursor: 'pointer', transition: 'all 0.15s',
                  background: filterCategory === cat ? 'var(--ink)' : 'var(--paper)',
                  color: filterCategory === cat ? 'var(--paper)' : 'var(--muted)',
                }}
              >
                {cat === 'all' ? 'All' : 'Payments'}
              </button>
            ))}
          </div>

          {filteredTests.map(test => {
            const result = results[test.id]
            const isOpen = expanded === test.id
            const isLoading = loading === test.id
            const bodyStr = editedBodies[test.id] || (test.body ? JSON.stringify(test.body, null, 2) : '')
            const ms = methodStyle(test.method)

            return (
              <div key={test.id} className="card" style={{ padding: 0, overflow: 'hidden' }}>
                {/* Header */}
                <div
                  style={{ padding: '13px 18px', display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', borderBottom: isOpen ? '1px solid var(--line)' : 'none' }}
                  onClick={() => setExpanded(isOpen ? null : test.id)}
                >
                  <span style={{ ...ms, padding: '2px 8px', borderRadius: '5px', fontSize: '11px', fontWeight: 700, fontFamily: 'DM Mono', flexShrink: 0 }}>
                    {test.method}
                  </span>
                  <code style={{ fontSize: '12px', fontFamily: 'DM Mono, monospace', flex: 1, color: 'var(--ink)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {test.endpoint}
                  </code>
                  <span style={{ fontSize: '12px', color: 'var(--muted)', flexShrink: 0, display: 'none' }}>{test.description}</span>
                  {result && (
                    <span style={{
                      fontSize: '11px', fontWeight: 700, fontFamily: 'DM Mono',
                      color: statusColor(result.status),
                      background: statusBg(result.status),
                      padding: '2px 8px', borderRadius: '20px', flexShrink: 0,
                    }}>
                      {result.status || 'ERR'} · {result.time}ms
                    </span>
                  )}
                  {isOpen ? <ChevronUp size={15} style={{ color: 'var(--muted)', flexShrink: 0 }} /> : <ChevronDown size={15} style={{ color: 'var(--muted)', flexShrink: 0 }} />}
                </div>

                {isOpen && (
                  <div style={{ padding: '16px 18px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
                    <p style={{ margin: 0, fontSize: '13px', color: 'var(--muted)' }}>{test.description}</p>

                    {/* Request headers preview */}
                    <div>
                      <label style={{ fontSize: '11px', fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.4px', display: 'block', marginBottom: '6px' }}>
                        Request Headers
                      </label>
                      <div style={{ background: '#f8fafc', border: '1px solid var(--line)', borderRadius: '8px', padding: '10px 14px', fontFamily: 'DM Mono', fontSize: '12px', color: 'var(--muted)', lineHeight: '1.8' }}>
                        <div><span style={{ color: '#7c3aed' }}>Authorization:</span> Bearer {apiKey ? apiKey.slice(0, 12) + '…' : 'your_api_key'}</div>
                        <div><span style={{ color: '#7c3aed' }}>Content-Type:</span> application/json</div>
                      </div>
                    </div>

                    {/* Editable body */}
                    {test.body && (
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                          <label style={{ fontSize: '11px', fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.4px' }}>
                            Request Body
                          </label>
                          <button
                            onClick={() => setEditedBodies(prev => { const n = { ...prev }; delete n[test.id]; return n })}
                            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted)', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '4px' }}
                          >
                            <RotateCcw size={11} /> Reset
                          </button>
                        </div>
                        <textarea
                          value={bodyStr}
                          onChange={e => setEditedBodies(prev => ({ ...prev, [test.id]: e.target.value }))}
                          rows={7}
                          className="input"
                          style={{ width: '100%', fontFamily: 'DM Mono, monospace', fontSize: '12px', resize: 'vertical', boxSizing: 'border-box', lineHeight: '1.6' }}
                        />
                      </div>
                    )}

                    {/* Run button */}
                    <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                      <button
                        onClick={() => runTest(test)}
                        disabled={isLoading || !apiKey.trim()}
                        className="btn btn-primary"
                        style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}
                      >
                        {isLoading
                          ? <Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} />
                          : <Play size={14} />
                        }
                        {isLoading ? 'Sending…' : `Send Request`}
                      </button>
                      {result && (
                        <span style={{ fontSize: '12px', color: 'var(--muted)' }}>
                          Last run: {result.time}ms
                        </span>
                      )}
                    </div>

                    {/* Response */}
                    {result && (
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.4px' }}>Response</span>
                            <span style={{
                              fontSize: '11px', fontWeight: 700, fontFamily: 'DM Mono',
                              color: statusColor(result.status),
                              background: statusBg(result.status),
                              padding: '2px 8px', borderRadius: '20px',
                            }}>
                              {result.status || 'Network Error'} · {result.time}ms
                            </span>
                          </div>
                          <button
                            onClick={() => copyText(JSON.stringify(result.data, null, 2), `res-${test.id}`)}
                            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted)', display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '12px', fontWeight: 600 }}
                          >
                            {copied === `res-${test.id}` ? <Check size={12} /> : <Copy size={12} />}
                            Copy
                          </button>
                        </div>
                        <pre ref={responseRef} style={{ background: '#0f1117', color: '#e2e8f0', padding: '14px 16px', borderRadius: '10px', fontSize: '12px', fontFamily: 'DM Mono, monospace', overflowX: 'auto', maxHeight: '320px', overflowY: 'auto', margin: 0, lineHeight: '1.6' }}>
                          {result.error ? `// Network Error\n${result.error}` : JSON.stringify(result.data, null, 2)}
                        </pre>

                        {/* Checkout URL action */}
                        {result.data && typeof result.data === 'object' && (result.data as any).checkout_url && (
                          <div style={{ marginTop: '12px', padding: '12px 16px', background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '10px', display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                            <Check size={15} color="#16a34a" />
                            <span style={{ fontSize: '13px', fontWeight: 600, color: '#14532d', flex: 1 }}>
                              Payment created! Share this checkout link with your customer.
                            </span>
                            <div style={{ display: 'flex', gap: '8px' }}>
                              <button
                                onClick={() => copyText((result.data as any).checkout_url, `url-${test.id}`)}
                                className="btn"
                                style={{ fontSize: '12px', display: 'flex', alignItems: 'center', gap: '5px' }}
                              >
                                {copied === `url-${test.id}` ? <Check size={12} /> : <Copy size={12} />}
                                Copy URL
                              </button>
                              <a
                                href={(result.data as any).checkout_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="btn btn-primary"
                                style={{ fontSize: '12px', display: 'flex', alignItems: 'center', gap: '5px', textDecoration: 'none' }}
                              >
                                <ExternalLink size={12} /> Open Checkout
                              </a>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      {/* ── Scenarios Tab ── */}
      {activeTab === 'scenarios' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <p style={{ fontSize: '13px', color: 'var(--muted)', margin: 0 }}>
            Pre-built test flows. Each scenario runs a sequence of API calls automatically.
          </p>
          {SCENARIOS.map(scenario => (
            <div key={scenario.id} className="card" style={{ padding: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '14px' }}>
                <div style={{ fontSize: '24px', flexShrink: 0 }}>{scenario.icon}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, fontSize: '15px', marginBottom: '4px' }}>{scenario.title}</div>
                  <div style={{ fontSize: '13px', color: 'var(--muted)', marginBottom: '12px' }}>{scenario.desc}</div>
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '14px' }}>
                    {scenario.steps.map((stepId, i) => {
                      const test = allTests.find(t => t.id === stepId) || TESTS.find(t => t.id === stepId)
                      return test ? (
                        <div key={stepId} style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <span style={{ fontSize: '11px', background: 'var(--paper)', border: '1px solid var(--line)', borderRadius: '20px', padding: '2px 10px', fontWeight: 600, color: 'var(--muted)' }}>
                            {i + 1}. {test.name}
                          </span>
                          {i < scenario.steps.length - 1 && <span style={{ color: 'var(--muted)', fontSize: '12px' }}>→</span>}
                        </div>
                      ) : null
                    })}
                  </div>
                  <button
                    onClick={async () => {
                      if (!apiKey.trim()) { alert('Enter your API key first!'); return }
                      setActiveTab('tester')
                      for (const stepId of scenario.steps) {
                        const test = allTests.find(t => t.id === stepId) || TESTS.find(t => t.id === stepId)
                        if (test) {
                          setExpanded(test.id)
                          await runTest(test)
                          await new Promise(r => setTimeout(r, 400))
                        }
                      }
                    }}
                    className="btn btn-primary"
                    style={{ fontSize: '13px', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                    disabled={!apiKey.trim()}
                  >
                    <Play size={13} /> Run Scenario
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── History Tab ── */}
      {activeTab === 'history' && (
        <div>
          {history.length === 0 ? (
            <div className="card" style={{ padding: '48px 24px', textAlign: 'center' }}>
              <Clock size={32} style={{ color: 'var(--muted)', margin: '0 auto 12px' }} strokeWidth={1.5} />
              <p style={{ fontSize: '14px', fontWeight: 600, margin: '0 0 6px' }}>No requests yet</p>
              <p style={{ fontSize: '13px', color: 'var(--muted)', margin: 0 }}>Run some API calls and they'll appear here.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                <span style={{ fontSize: '12px', color: 'var(--muted)' }}>{history.length} request{history.length !== 1 ? 's' : ''}</span>
                <button
                  onClick={() => setHistory([])}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted)', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '4px', fontWeight: 600 }}
                >
                  <Trash2 size={12} /> Clear all
                </button>
              </div>
              {history.map(entry => (
                <div key={entry.id} className="card" style={{ padding: '14px 16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: entry.data ? '10px' : 0 }}>
                    <span style={{ ...methodStyle(entry.method), padding: '2px 7px', borderRadius: '4px', fontSize: '10px', fontWeight: 700, fontFamily: 'DM Mono', flexShrink: 0 }}>
                      {entry.method}
                    </span>
                    <code style={{ fontSize: '12px', fontFamily: 'DM Mono', flex: 1, color: 'var(--ink)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {entry.endpoint}
                    </code>
                    <span style={{
                      fontSize: '11px', fontWeight: 700,
                      color: statusColor(entry.status),
                      background: statusBg(entry.status),
                      padding: '2px 8px', borderRadius: '20px', fontFamily: 'DM Mono', flexShrink: 0,
                    }}>
                      {entry.status || 'ERR'} · {entry.time}ms
                    </span>
                    <span style={{ fontSize: '11px', color: 'var(--muted)', flexShrink: 0 }}>
                      {formatTime(entry.timestamp)}
                    </span>
                  </div>
                  {entry.data != null && (
                    <pre style={{ background: '#0f1117', color: '#e2e8f0', padding: '10px 14px', borderRadius: '8px', fontSize: '11px', fontFamily: 'DM Mono', overflowX: 'auto', maxHeight: '160px', overflowY: 'auto', margin: 0 }}>
                      {JSON.stringify(entry.data, null, 2)}
                    </pre>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}
