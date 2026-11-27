'use client'

import { useState, useEffect, useRef } from 'react'
import { Wallet, Loader2, ChevronDown, Copy, Check, ExternalLink, LogOut, RefreshCw } from 'lucide-react'

interface WalletInfo {
  id: string
  address: string
  usdcBalance: string
  eurcBalance?: string
  extraAddresses?: { blockchain: string; address: string }[]
}

const DISCONNECT_KEY = 'circle_wallet_disconnected'

export default function WalletWidget() {
  const [wallet, setWallet] = useState<WalletInfo | null>(null)
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const [copied, setCopied] = useState<string | null>(null)
  const [disconnecting, setDisconnecting] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const isDisconnected = localStorage.getItem(DISCONNECT_KEY) === 'true'
    if (isDisconnected) { setLoading(false); setWallet(null); return }
    fetchWallet()
  }, [])

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  async function fetchWallet() {
    setLoading(true)
    try {
      const res = await fetch('/api/circle/wallet')
      const data = await res.json()
      if (data.wallet) {
        setWallet(data.wallet)
        localStorage.removeItem(DISCONNECT_KEY)
        window.dispatchEvent(new Event('circle_wallet_connected'))
      } else {
        setWallet(null)
      }
    } catch {}
    finally { setLoading(false) }
  }

  function copyAddr(addr: string, key: string) {
    navigator.clipboard.writeText(addr)
    setCopied(key)
    setTimeout(() => setCopied(null), 2000)
  }

  function disconnect() {
    setDisconnecting(true)
    setTimeout(() => {
      localStorage.setItem(DISCONNECT_KEY, 'true')
      setWallet(null)
      setDisconnecting(false)
      setOpen(false)
      window.dispatchEvent(new Event('circle_wallet_disconnected'))
    }, 400)
  }

  async function connect() {
    setOpen(false)
    setLoading(true)
    localStorage.removeItem(DISCONNECT_KEY)
    try {
      const initRes = await fetch('/api/circle/init-user', { method: 'POST' })
      const initData = await initRes.json()
      if (!initRes.ok) { setLoading(false); return }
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
    } catch { setLoading(false) }
  }

  const usdc = parseFloat(wallet?.usdcBalance || '0')
  const eurc = parseFloat(wallet?.eurcBalance || '0')
  const balance = usdc.toFixed(2)
  const shortAddress = wallet ? `${wallet.address.slice(0, 6)}...${wallet.address.slice(-4)}` : ''

  return (
    <div ref={dropdownRef} style={{ position: 'relative' }}>

      {/* ── Trigger Button ── */}
      <button
        onClick={() => setOpen(o => !o)}
        style={{
          display: 'flex', alignItems: 'center', gap: '8px',
          padding: '7px 12px', borderRadius: '12px',
          border: '1.5px solid var(--line)',
          background: 'var(--surface)', color: 'var(--ink)',
          cursor: 'pointer', fontSize: '13px', fontWeight: 700,
          transition: 'all 0.2s ease', whiteSpace: 'nowrap',
        }}
      >
        <div style={{
          width: '8px', height: '8px', borderRadius: '50%', flexShrink: 0,
          background: loading ? '#f59e0b' : wallet ? '#16a34a' : '#94a3b8',
        }} />
        {loading
          ? <Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} />
          : wallet
          ? <>
              <span style={{ fontFamily: 'DM Mono, monospace', fontSize: '12px' }}>{shortAddress}</span>
              <span style={{ color: 'var(--muted)' }}>·</span>
              <span>${balance}</span>
            </>
          : <><Wallet size={14} /><span>Connect Wallet</span></>
        }
        <ChevronDown size={13} color="var(--muted)"
          style={{ transform: open ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
      </button>

      {/* ── Dropdown ── */}
      {open && (
        <div style={{
          position: 'absolute', top: 'calc(100% + 8px)', right: 0,
          width: '290px', background: 'var(--surface)',
          border: '1.5px solid var(--line)', borderRadius: '16px',
          boxShadow: '0 20px 60px rgba(0,0,0,0.15)',
          zIndex: 1000, overflow: 'hidden',
        }}>

          {/* ── No wallet ── */}
          {!wallet && !loading && (
            <div style={{ padding: '24px', textAlign: 'center' }}>
              <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: 'var(--mint)', color: '#1d5c3a', display: 'grid', placeItems: 'center', margin: '0 auto 12px' }}>
                <Wallet size={22} strokeWidth={1.5} />
              </div>
              <div style={{ fontSize: '14px', fontWeight: 800, color: 'var(--ink)', marginBottom: '6px' }}>Wallet Disconnected</div>
              <div style={{ fontSize: '12px', color: 'var(--muted)', marginBottom: '16px' }}>Reconnect your Circle Wallet</div>
              <button onClick={connect} className="button lime" style={{ width: '100%', justifyContent: 'center', fontSize: '13px', padding: '11px' }}>
                <Wallet size={14} /> Connect Circle Wallet
              </button>
            </div>
          )}

          {/* ── Loading ── */}
          {loading && (
            <div style={{ padding: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', color: 'var(--muted)', fontSize: '13px' }}>
              <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} /> Connecting...
            </div>
          )}

          {/* ── Wallet connected ── */}
          {wallet && !loading && (
            <>
              {/* Header */}
              <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--line)', background: 'var(--canvas)' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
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
                <div style={{ textAlign: 'center', padding: '6px 0' }}>
                  <div style={{ fontSize: '28px', fontWeight: 800, letterSpacing: '-1px', color: 'var(--ink)' }}>
                    ${balance}
                  </div>
                  {eurc > 0 && (
                    <div style={{ fontSize: '13px', fontWeight: 700, color: '#7c3aed', marginTop: '2px' }}>
                      + €{eurc.toFixed(2)} EURC
                    </div>
                  )}
                  <div style={{ fontSize: '11px', color: 'var(--muted)', marginTop: '3px' }}>
                    USDC{eurc > 0 ? ' + EURC' : ''} · All chains
                  </div>
                </div>
              </div>

              {/* EVM Address */}
              <div style={{ padding: '10px 20px', borderBottom: '1px solid var(--line)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ fontSize: '10px', color: 'var(--muted)', fontWeight: 700, textTransform: 'uppercase', marginBottom: '2px' }}>EVM Address</div>
                  <div style={{ fontFamily: 'DM Mono, monospace', fontSize: '12px', color: 'var(--ink)', fontWeight: 600 }}>{shortAddress}</div>
                </div>
                <div style={{ display: 'flex', gap: '6px' }}>
                  <button onClick={() => copyAddr(wallet.address, 'evm')}
                    style={{ background: 'var(--canvas)', border: '1px solid var(--line)', borderRadius: '8px', padding: '5px 8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', color: 'var(--muted)', fontWeight: 700 }}>
                    {copied === 'evm' ? <><Check size={11} /> Copied</> : <><Copy size={11} /> Copy</>}
                  </button>
                  <a href={`https://explorer.testnet.arc.io/address/${wallet.address}`} target="_blank" rel="noopener noreferrer"
                    style={{ background: 'var(--canvas)', border: '1px solid var(--line)', borderRadius: '8px', padding: '5px 8px', display: 'flex', alignItems: 'center', fontSize: '11px', color: 'var(--muted)' }}>
                    <ExternalLink size={11} />
                  </a>
                </div>
              </div>

              {/* Extra addresses (e.g. Aptos) */}
              {wallet.extraAddresses && wallet.extraAddresses.map((extra) => {
                const shortExtra = `${extra.address.slice(0, 6)}...${extra.address.slice(-4)}`
                const label = extra.blockchain.replace('-TESTNET', '').replace('-DEVNET', '')
                return (
                  <div key={extra.blockchain} style={{ padding: '10px 20px', borderBottom: '1px solid var(--line)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div>
                      <div style={{ fontSize: '10px', color: 'var(--muted)', fontWeight: 700, textTransform: 'uppercase', marginBottom: '2px' }}>{label} Address</div>
                      <div style={{ fontFamily: 'DM Mono, monospace', fontSize: '12px', color: 'var(--ink)', fontWeight: 600 }}>{shortExtra}</div>
                    </div>
                    <button onClick={() => copyAddr(extra.address, extra.blockchain)}
                      style={{ background: 'var(--canvas)', border: '1px solid var(--line)', borderRadius: '8px', padding: '5px 8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', color: 'var(--muted)', fontWeight: 700 }}>
                      {copied === extra.blockchain ? <><Check size={11} /> Copied</> : <><Copy size={11} /> Copy</>}
                    </button>
                  </div>
                )
              })}

              {/* Refresh + Disconnect */}
              <div style={{ padding: '10px 20px', display: 'flex', gap: '8px' }}>
                <button onClick={fetchWallet}
                  style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', padding: '9px', borderRadius: '10px', border: '1.5px solid var(--line)', background: 'var(--canvas)', color: 'var(--muted)', cursor: 'pointer', fontSize: '12px', fontWeight: 700 }}>
                  <RefreshCw size={13} /> Refresh
                </button>
                <button onClick={disconnect} disabled={disconnecting}
                  style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', padding: '9px', borderRadius: '10px', border: '1.5px solid #fecaca', background: '#ffe7e8', color: 'var(--danger)', cursor: 'pointer', fontSize: '12px', fontWeight: 700 }}>
                  {disconnecting ? <Loader2 size={13} style={{ animation: 'spin 1s linear infinite' }} /> : <><LogOut size={13} /> Disconnect</>}
                </button>
              </div>
            </>
          )}
        </div>
      )}

      <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
    </div>
  )
}
