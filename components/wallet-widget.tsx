'use client'

import { useState, useEffect, useRef } from 'react'
import { Wallet, Loader2, ChevronDown, Copy, Check, ArrowUpRight, ArrowDownLeft, ExternalLink, X, AlertCircle } from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'

interface WalletInfo {
  id: string
  address: string
  usdcBalance: string
}

export default function WalletWidget() {
  const [wallet, setWallet] = useState<WalletInfo | null>(null)
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  const [view, setView] = useState<'main' | 'receive' | 'send'>('main')
  const dropdownRef = useRef<HTMLDivElement>(null)

  // Send form
  const [sendAddress, setSendAddress] = useState('')
  const [sendAmount, setSendAmount] = useState('')
  const [sending, setSending] = useState(false)
  const [sendError, setSendError] = useState('')
  const [sendSuccess, setSendSuccess] = useState(false)

  useEffect(() => {
    fetchWallet()
  }, [])

  // Close on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setOpen(false)
        setView('main')
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  async function fetchWallet() {
    setLoading(true)
    try {
      const res = await fetch('/api/circle/wallet')
      const data = await res.json()
      if (data.wallet) setWallet(data.wallet)
    } catch {}
    finally { setLoading(false) }
  }

  function copyAddress() {
    if (!wallet) return
    navigator.clipboard.writeText(wallet.address)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  async function handleSend() {
    if (!wallet || !sendAddress || !sendAmount) return
    setSendError('')
    setSending(true)
    setSendSuccess(false)
    try {
      const res = await fetch('/api/circle/withdraw', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ walletId: wallet.id, destinationAddress: sendAddress.trim(), amount: sendAmount }),
      })
      const data = await res.json()
      if (!res.ok) { setSendError(data.error || 'Send failed'); return }

      const { loadCircleSDK } = await import('@/lib/circle/sdk')
      const W3SSdk = await loadCircleSDK()
      const sdk = new W3SSdk({ appSettings: { appId: process.env.NEXT_PUBLIC_CIRCLE_APP_ID! } })
      await sdk.getDeviceId()
      sdk.setAuthentication({ userToken: data.userToken, encryptionKey: data.encryptionKey })
      await new Promise<void>((resolve, reject) => {
        sdk.execute(data.challengeId, (err: any) => { if (err) reject(err); else resolve() })
      })
      setSendSuccess(true)
      setSendAddress('')
      setSendAmount('')
      setTimeout(() => { fetchWallet(); setSendSuccess(false); setView('main') }, 2000)
    } catch (err: any) {
      setSendError(err?.message || 'Send failed')
    } finally { setSending(false) }
  }

  async function setupWallet() {
    try {
      const initRes = await fetch('/api/circle/init-user', { method: 'POST' })
      const initData = await initRes.json()
      if (!initRes.ok) return
      if (!initData.needsSetup) { await fetchWallet(); return }

      const { loadCircleSDK } = await import('@/lib/circle/sdk')
      const W3SSdk = await loadCircleSDK()
      const sdk = new W3SSdk({ appSettings: { appId: process.env.NEXT_PUBLIC_CIRCLE_APP_ID! } })
      await sdk.getDeviceId()
      sdk.setAuthentication({ userToken: initData.userToken, encryptionKey: initData.encryptionKey })
      await new Promise<void>((resolve, reject) => {
        sdk.execute(initData.challengeId, (err: any) => { if (err) reject(err); else resolve() })
      })
      await fetchWallet()
    } catch {}
  }

  const balance = parseFloat(wallet?.usdcBalance || '0').toFixed(2)
  const shortAddress = wallet ? `${wallet.address.slice(0, 6)}...${wallet.address.slice(-4)}` : ''

  return (
    <div ref={dropdownRef} style={{ position: 'relative' }}>
      {/* ── Trigger Button ── */}
      <button
        onClick={() => { setOpen(o => !o); setView('main') }}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          padding: '7px 12px',
          borderRadius: '12px',
          border: '1.5px solid var(--line)',
          background: 'var(--surface)',
          color: 'var(--ink)',
          cursor: 'pointer',
          fontSize: '13px',
          fontWeight: 700,
          transition: 'all 0.2s ease',
          whiteSpace: 'nowrap',
        }}
      >
        {/* Status dot */}
        <div style={{
          width: '8px', height: '8px', borderRadius: '50%',
          background: loading ? '#f59e0b' : wallet ? '#16a34a' : '#dc2626',
          flexShrink: 0,
        }} />

        {loading ? (
          <Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} />
        ) : wallet ? (
          <>
            <span style={{ fontFamily: 'DM Mono, monospace', fontSize: '12px' }}>{shortAddress}</span>
            <span style={{ color: 'var(--muted)', fontSize: '12px' }}>·</span>
            <span>${balance}</span>
          </>
        ) : (
          <>
            <Wallet size={14} />
            <span>Connect Wallet</span>
          </>
        )}
        <ChevronDown size={13} color="var(--muted)" style={{ transform: open ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
      </button>

      {/* ── Dropdown ── */}
      {open && (
        <div style={{
          position: 'absolute',
          top: 'calc(100% + 8px)',
          right: 0,
          width: '300px',
          background: 'var(--surface)',
          border: '1.5px solid var(--line)',
          borderRadius: '16px',
          boxShadow: '0 20px 60px rgba(0,0,0,0.15)',
          zIndex: 1000,
          overflow: 'hidden',
        }}>

          {/* No wallet */}
          {!wallet && !loading && (
            <div style={{ padding: '24px', textAlign: 'center' }}>
              <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: 'var(--mint)', color: '#1d5c3a', display: 'grid', placeItems: 'center', margin: '0 auto 12px' }}>
                <Wallet size={22} strokeWidth={1.5} />
              </div>
              <div style={{ fontSize: '14px', fontWeight: 800, color: 'var(--ink)', marginBottom: '6px' }}>No Wallet Connected</div>
              <div style={{ fontSize: '12px', color: 'var(--muted)', marginBottom: '16px' }}>Create a Circle Wallet to send & receive USDC</div>
              <button onClick={setupWallet} className="button lime" style={{ width: '100%', justifyContent: 'center', fontSize: '13px', padding: '11px' }}>
                <Wallet size={14} /> Create Circle Wallet
              </button>
            </div>
          )}

          {/* Loading */}
          {loading && (
            <div style={{ padding: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', color: 'var(--muted)', fontSize: '13px' }}>
              <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} /> Loading wallet...
            </div>
          )}

          {/* Wallet connected — Main view */}
          {wallet && view === 'main' && (
            <>
              {/* Header */}
              <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--line)', background: 'var(--canvas)' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{ width: '28px', height: '28px', borderRadius: '8px', background: 'var(--mint)', color: '#1d5c3a', display: 'grid', placeItems: 'center' }}>
                      <Wallet size={14} />
                    </div>
                    <span style={{ fontSize: '13px', fontWeight: 800, color: 'var(--ink)' }}>Circle Wallet</span>
                  </div>
                  <span style={{ fontSize: '11px', color: '#16a34a', background: '#f0fdf4', padding: '2px 8px', borderRadius: '20px', fontWeight: 700, border: '1px solid #bbf7d0' }}>
                    ● Connected
                  </span>
                </div>

                {/* Balance */}
                <div style={{ textAlign: 'center', padding: '8px 0' }}>
                  <div style={{ fontSize: '28px', fontWeight: 800, letterSpacing: '-1px', color: 'var(--ink)' }}>${balance}</div>
                  <div style={{ fontSize: '11px', color: 'var(--muted)', marginTop: '2px' }}>USDC · Arc Testnet</div>
                </div>
              </div>

              {/* Address */}
              <div style={{ padding: '12px 20px', borderBottom: '1px solid var(--line)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ fontSize: '10px', color: 'var(--muted)', fontWeight: 700, textTransform: 'uppercase', marginBottom: '2px' }}>Address</div>
                  <div style={{ fontFamily: 'DM Mono, monospace', fontSize: '12px', color: 'var(--ink)', fontWeight: 600 }}>{shortAddress}</div>
                </div>
                <div style={{ display: 'flex', gap: '6px' }}>
                  <button onClick={copyAddress} style={{ background: 'var(--canvas)', border: '1px solid var(--line)', borderRadius: '8px', padding: '5px 8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', color: 'var(--muted)', fontWeight: 700 }}>
                    {copied ? <><Check size={11} /> Copied</> : <><Copy size={11} /> Copy</>}
                  </button>
                  <a href={`https://explorer.testnet.arc.io/address/${wallet.address}`} target="_blank" rel="noopener noreferrer" style={{ background: 'var(--canvas)', border: '1px solid var(--line)', borderRadius: '8px', padding: '5px 8px', cursor: 'pointer', display: 'flex', alignItems: 'center', fontSize: '11px', color: 'var(--muted)' }}>
                    <ExternalLink size={11} />
                  </a>
                </div>
              </div>

              {/* Actions */}
              <div style={{ padding: '12px 20px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                <button
                  onClick={() => setView('receive')}
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', padding: '10px', borderRadius: '10px', border: '1.5px solid var(--line)', background: 'var(--canvas)', color: 'var(--ink)', cursor: 'pointer', fontSize: '13px', fontWeight: 700 }}
                >
                  <ArrowDownLeft size={14} /> Receive
                </button>
                <button
                  onClick={() => setView('send')}
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', padding: '10px', borderRadius: '10px', border: 'none', background: 'var(--lime)', color: '#1d5c3a', cursor: 'pointer', fontSize: '13px', fontWeight: 700 }}
                >
                  <ArrowUpRight size={14} /> Send
                </button>
              </div>

              {/* Refresh */}
              <div style={{ padding: '0 20px 12px', textAlign: 'center' }}>
                <button onClick={fetchWallet} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted)', fontSize: '11px', fontWeight: 600 }}>
                  ↻ Refresh balance
                </button>
              </div>
            </>
          )}

          {/* ── Receive View ── */}
          {wallet && view === 'receive' && (
            <>
              <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--line)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <button onClick={() => setView('main')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted)', padding: '2px 6px', borderRadius: '6px' }}>←</button>
                <span style={{ fontSize: '14px', fontWeight: 800, color: 'var(--ink)' }}>Receive USDC</span>
              </div>
              <div style={{ padding: '20px', textAlign: 'center' }}>
                <div style={{ display: 'inline-block', padding: '12px', background: 'white', borderRadius: '12px', border: '1px solid var(--line)', marginBottom: '14px' }}>
                  <QRCodeSVG value={wallet.address} size={150} />
                </div>
                <div style={{ fontFamily: 'DM Mono, monospace', fontSize: '11px', color: 'var(--muted)', wordBreak: 'break-all', marginBottom: '12px', padding: '8px 12px', background: 'var(--canvas)', borderRadius: '8px', border: '1px solid var(--line)' }}>
                  {wallet.address}
                </div>
                <button onClick={copyAddress} className="button secondary" style={{ width: '100%', justifyContent: 'center', fontSize: '13px', gap: '6px' }}>
                  {copied ? <><Check size={13} /> Copied!</> : <><Copy size={13} /> Copy Address</>}
                </button>
                <div style={{ fontSize: '11px', color: 'var(--muted)', marginTop: '10px' }}>
                  Send USDC on Arc Testnet only.{' '}
                  <a href="https://faucet.circle.com" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent)', fontWeight: 700 }}>Get test USDC →</a>
                </div>
              </div>
            </>
          )}

          {/* ── Send View ── */}
          {wallet && view === 'send' && (
            <>
              <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--line)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <button onClick={() => { setView('main'); setSendError(''); setSendSuccess(false) }} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted)', padding: '2px 6px', borderRadius: '6px' }}>←</button>
                <span style={{ fontSize: '14px', fontWeight: 800, color: 'var(--ink)' }}>Send USDC</span>
              </div>
              <div style={{ padding: '20px' }}>

                {sendSuccess ? (
                  <div style={{ textAlign: 'center', padding: '10px 0' }}>
                    <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: '#dff8e9', color: '#16a34a', display: 'grid', placeItems: 'center', margin: '0 auto 12px' }}>
                      ✓
                    </div>
                    <div style={{ fontSize: '14px', fontWeight: 800, color: 'var(--ink)' }}>Sent!</div>
                    <div style={{ fontSize: '12px', color: 'var(--muted)', marginTop: '4px' }}>Transaction submitted to Arc</div>
                  </div>
                ) : (
                  <>
                    <div style={{ fontSize: '12px', color: 'var(--muted)', marginBottom: '12px' }}>
                      Available: <strong style={{ color: 'var(--ink)' }}>${balance} USDC</strong>
                    </div>

                    <input
                      type="text"
                      value={sendAddress}
                      onChange={e => setSendAddress(e.target.value)}
                      placeholder="To: 0x..."
                      style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1.5px solid var(--line)', background: 'var(--canvas)', color: 'var(--ink)', fontSize: '12px', fontFamily: 'DM Mono, monospace', marginBottom: '8px', boxSizing: 'border-box', outline: 'none' }}
                    />

                    <div style={{ position: 'relative', marginBottom: '12px' }}>
                      <input
                        type="number"
                        value={sendAmount}
                        onChange={e => setSendAmount(e.target.value)}
                        placeholder="0.00"
                        min="0.01"
                        style={{ width: '100%', padding: '10px 50px 10px 12px', borderRadius: '8px', border: '1.5px solid var(--line)', background: 'var(--canvas)', color: 'var(--ink)', fontSize: '14px', fontWeight: 700, boxSizing: 'border-box', outline: 'none' }}
                      />
                      <span style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', fontSize: '11px', color: 'var(--muted)', fontWeight: 700 }}>USDC</span>
                    </div>

                    {sendError && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 12px', background: '#ffe7e8', borderRadius: '8px', marginBottom: '10px', fontSize: '12px', color: 'var(--danger)' }}>
                        <AlertCircle size={13} /> {sendError}
                      </div>
                    )}

                    <button
                      onClick={handleSend}
                      disabled={sending || !sendAddress || !sendAmount}
                      className="button lime"
                      style={{ width: '100%', justifyContent: 'center', fontSize: '13px', padding: '11px', gap: '6px', opacity: (!sendAddress || !sendAmount) ? 0.6 : 1 }}
                    >
                      {sending
                        ? <><Loader2 size={13} style={{ animation: 'spin 1s linear infinite' }} /> Waiting PIN...</>
                        : <><ArrowUpRight size={13} /> Send</>}
                    </button>
                  </>
                )}
              </div>
            </>
          )}
        </div>
      )}

      <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
    </div>
  )
}
