'use client'

import { useState } from 'react'
import { ArrowDownLeft, ArrowUpRight, Loader2, CheckCircle, AlertCircle, X, Copy, Check } from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'

interface WalletData {
  id: string
  address: string
  usdcBalance: string
}

export default function SendReceiveTabs() {
  const [activeTab, setActiveTab] = useState<'receive' | 'send'>('receive')
  const [wallet, setWallet] = useState<WalletData | null>(null)
  const [loadingWallet, setLoadingWallet] = useState(false)
  const [walletError, setWalletError] = useState('')
  const [copied, setCopied] = useState(false)

  // Send form
  const [sendAddress, setSendAddress] = useState('')
  const [sendAmount, setSendAmount] = useState('')
  const [sending, setSending] = useState(false)
  const [sendError, setSendError] = useState('')
  const [sendSuccess, setSendSuccess] = useState(false)

  async function loadWallet() {
    setLoadingWallet(true)
    setWalletError('')
    try {
      const res = await fetch('/api/circle/wallet')
      const data = await res.json()
      if (data.wallet) {
        setWallet(data.wallet)
      } else {
        setWalletError('No Circle wallet found. Create one in Settings.')
      }
    } catch {
      setWalletError('Failed to load wallet.')
    } finally {
      setLoadingWallet(false)
    }
  }

  // Load wallet on first tab switch
  function handleTab(tab: 'receive' | 'send') {
    setActiveTab(tab)
    if (!wallet && !loadingWallet) loadWallet()
  }

  function copyAddress() {
    if (!wallet) return
    navigator.clipboard.writeText(wallet.address)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  async function handleSend() {
    if (!wallet) return
    setSendError('')
    setSendSuccess(false)
    setSending(true)

    try {
      const res = await fetch('/api/circle/withdraw', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          walletId: wallet.id,
          destinationAddress: sendAddress.trim(),
          amount: sendAmount,
        }),
      })
      const data = await res.json()
      if (!res.ok) { setSendError(data.error || 'Send failed'); return }

      const { loadCircleSDK } = await import('@/lib/circle/sdk')
      const W3SSdk = await loadCircleSDK()
      const sdk = new W3SSdk({
        appSettings: { appId: process.env.NEXT_PUBLIC_CIRCLE_APP_ID! }
      })
      await sdk.getDeviceId()
      sdk.setAuthentication({ userToken: data.userToken, encryptionKey: data.encryptionKey })

      await new Promise<void>((resolve, reject) => {
        sdk.execute(data.challengeId, (err: any) => {
          if (err) reject(err)
          else resolve()
        })
      })

      setSendSuccess(true)
      setSendAddress('')
      setSendAmount('')

      // Refresh balance
      setTimeout(() => { loadWallet(); setSendSuccess(false) }, 2500)

    } catch (err: any) {
      setSendError(err?.message || 'Send failed')
    } finally {
      setSending(false)
    }
  }

  return (
    <div style={{ marginTop: '24px' }}>
      {/* Tab Header */}
      <div style={{
        display: 'flex',
        gap: '8px',
        marginBottom: '0',
        borderBottom: '2px solid var(--line)',
        paddingBottom: '0',
      }}>
        {[
          { key: 'receive', label: 'Receive', icon: <ArrowDownLeft size={15} /> },
          { key: 'send', label: 'Send', icon: <ArrowUpRight size={15} /> },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => handleTab(tab.key as 'receive' | 'send')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '7px',
              padding: '10px 20px',
              background: 'none',
              border: 'none',
              borderBottom: activeTab === tab.key ? '2px solid var(--ink)' : '2px solid transparent',
              marginBottom: '-2px',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: 700,
              color: activeTab === tab.key ? 'var(--ink)' : 'var(--muted)',
              transition: 'all 0.15s ease',
            }}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="card" style={{ borderTopLeftRadius: 0, padding: '24px', marginTop: '0' }}>

        {/* Loading wallet */}
        {loadingWallet && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--muted)', fontSize: '13px' }}>
            <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} />
            Loading your Circle wallet...
          </div>
        )}

        {/* Wallet error */}
        {walletError && !loadingWallet && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 16px', background: '#ffe7e8', borderRadius: '10px', fontSize: '13px', color: 'var(--danger)' }}>
            <AlertCircle size={15} />
            {walletError}{' '}
            <a href="/settings" style={{ color: 'var(--accent)', fontWeight: 700, textDecoration: 'none' }}>Go to Settings →</a>
          </div>
        )}

        {/* ── Receive Tab ── */}
        {activeTab === 'receive' && !loadingWallet && !walletError && (
          wallet ? (
            <div>
              <p style={{ fontSize: '13px', color: 'var(--muted)', margin: '0 0 20px' }}>
                Share this address to receive USDC on <strong style={{ color: 'var(--ink)' }}>Arc Testnet</strong>.
              </p>

              {/* QR Code */}
              <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '20px' }}>
                <div style={{ padding: '16px', background: 'white', borderRadius: '14px', border: '1px solid var(--line)', display: 'inline-block' }}>
                  <QRCodeSVG value={wallet.address} size={160} />
                </div>
              </div>

              {/* Balance */}
              <div style={{ textAlign: 'center', marginBottom: '20px' }}>
                <div style={{ fontSize: '11px', color: 'var(--muted)', textTransform: 'uppercase', fontWeight: 700, marginBottom: '4px' }}>Current Balance</div>
                <div style={{ fontSize: '28px', fontWeight: 800, letterSpacing: '-1px', color: 'var(--ink)' }}>
                  ${parseFloat(wallet.usdcBalance || '0').toFixed(2)} USDC
                </div>
              </div>

              {/* Address */}
              <div style={{ padding: '12px 16px', background: 'var(--canvas)', borderRadius: '10px', border: '1px solid var(--line)', display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
                <div style={{ flex: 1, overflow: 'hidden' }}>
                  <div style={{ fontSize: '11px', color: 'var(--muted)', fontWeight: 700, textTransform: 'uppercase', marginBottom: '3px' }}>Wallet Address</div>
                  <div style={{ fontFamily: 'DM Mono, monospace', fontSize: '12px', color: 'var(--ink)', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {wallet.address}
                  </div>
                </div>
                <button
                  onClick={copyAddress}
                  className="button secondary"
                  style={{ padding: '8px 12px', fontSize: '12px', flexShrink: 0, display: 'flex', alignItems: 'center', gap: '5px' }}
                >
                  {copied ? <><Check size={13} /> Copied</> : <><Copy size={13} /> Copy</>}
                </button>
              </div>

              {/* Faucet link */}
              <div className="dev-info-box">
                <AlertCircle size={14} style={{ flexShrink: 0, color: '#2563eb' }} />
                <p style={{ fontSize: '12px', color: 'var(--ink)', margin: 0, lineHeight: 1.5 }}>
                  Need test USDC? Get free tokens from{' '}
                  <a href="https://faucet.circle.com" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent)', fontWeight: 700 }}>
                    faucet.circle.com →
                  </a>
                </p>
              </div>
            </div>
          ) : !loadingWallet && (
            <div style={{ textAlign: 'center', padding: '20px 0' }}>
              <p style={{ fontSize: '13px', color: 'var(--muted)', marginBottom: '16px' }}>Load your Circle wallet to receive USDC.</p>
              <button onClick={loadWallet} className="button secondary" style={{ fontSize: '13px' }}>Load Wallet</button>
            </div>
          )
        )}

        {/* ── Send Tab ── */}
        {activeTab === 'send' && !loadingWallet && !walletError && (
          wallet ? (
            sendSuccess ? (
              <div style={{ textAlign: 'center', padding: '20px 0' }}>
                <div style={{ width: '56px', height: '56px', borderRadius: '50%', background: '#dff8e9', color: '#16a34a', display: 'grid', placeItems: 'center', margin: '0 auto 16px' }}>
                  <CheckCircle size={28} />
                </div>
                <div style={{ fontSize: '16px', fontWeight: 800, color: 'var(--ink)', marginBottom: '6px' }}>Sent Successfully!</div>
                <div style={{ fontSize: '13px', color: 'var(--muted)' }}>Transaction submitted to Arc Network</div>
              </div>
            ) : (
              <div>
                {/* Balance */}
                <div style={{ padding: '14px 16px', background: 'var(--canvas)', borderRadius: '10px', border: '1px solid var(--line)', marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '12px', color: 'var(--muted)', fontWeight: 700 }}>Available balance</span>
                  <span style={{ fontSize: '15px', fontWeight: 800, color: 'var(--ink)' }}>${parseFloat(wallet.usdcBalance || '0').toFixed(2)} USDC</span>
                </div>

                {/* To address */}
                <div style={{ marginBottom: '16px' }}>
                  <label style={{ fontSize: '12px', fontWeight: 700, color: 'var(--ink)', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', marginBottom: '8px' }}>
                    To Address
                  </label>
                  <input
                    type="text"
                    value={sendAddress}
                    onChange={e => setSendAddress(e.target.value)}
                    placeholder="0x..."
                    style={{ width: '100%', padding: '11px 14px', borderRadius: '10px', border: '1.5px solid var(--line)', background: 'var(--canvas)', color: 'var(--ink)', fontSize: '13px', fontFamily: 'DM Mono, monospace', boxSizing: 'border-box', outline: 'none' }}
                  />
                </div>

                {/* Amount */}
                <div style={{ marginBottom: '16px' }}>
                  <label style={{ fontSize: '12px', fontWeight: 700, color: 'var(--ink)', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', marginBottom: '8px' }}>
                    Amount (USDC)
                  </label>
                  <div style={{ position: 'relative' }}>
                    <input
                      type="number"
                      value={sendAmount}
                      onChange={e => setSendAmount(e.target.value)}
                      placeholder="0.00"
                      min="0.01"
                      step="0.01"
                      style={{ width: '100%', padding: '11px 60px 11px 14px', borderRadius: '10px', border: '1.5px solid var(--line)', background: 'var(--canvas)', color: 'var(--ink)', fontSize: '14px', fontWeight: 700, boxSizing: 'border-box', outline: 'none' }}
                    />
                    <span style={{ position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)', fontSize: '12px', fontWeight: 700, color: 'var(--muted)' }}>USDC</span>
                  </div>
                  <button
                    onClick={() => setSendAmount(wallet.usdcBalance)}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--accent)', fontSize: '12px', fontWeight: 700, marginTop: '6px', padding: 0 }}
                  >
                    Max: ${parseFloat(wallet.usdcBalance || '0').toFixed(2)}
                  </button>
                </div>

                {sendError && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 14px', background: '#ffe7e8', borderRadius: '10px', marginBottom: '16px', fontSize: '13px', color: 'var(--danger)' }}>
                    <AlertCircle size={14} /> {sendError}
                  </div>
                )}

                <div className="dev-info-box" style={{ marginBottom: '16px' }}>
                  <AlertCircle size={14} style={{ flexShrink: 0, color: '#2563eb' }} />
                  <p style={{ fontSize: '12px', color: 'var(--ink)', margin: 0, lineHeight: 1.5 }}>
                    You will confirm with your Circle PIN. Transaction goes to <strong>Arc Testnet</strong>.
                  </p>
                </div>

                <button
                  onClick={handleSend}
                  disabled={sending || !sendAddress || !sendAmount}
                  className="button lime"
                  style={{ width: '100%', justifyContent: 'center', fontSize: '14px', padding: '13px', gap: '8px', opacity: (!sendAddress || !sendAmount) ? 0.6 : 1 }}
                >
                  {sending
                    ? <><Loader2 size={15} style={{ animation: 'spin 1s linear infinite' }} /> Waiting for PIN...</>
                    : <><ArrowUpRight size={15} /> Send {sendAmount ? `${sendAmount} USDC` : 'USDC'}</>}
                </button>
              </div>
            )
          ) : !loadingWallet && (
            <div style={{ textAlign: 'center', padding: '20px 0' }}>
              <p style={{ fontSize: '13px', color: 'var(--muted)', marginBottom: '16px' }}>Load your Circle wallet to send USDC.</p>
              <button onClick={loadWallet} className="button secondary" style={{ fontSize: '13px' }}>Load Wallet</button>
            </div>
          )
        )}
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
    </div>
  )
}
