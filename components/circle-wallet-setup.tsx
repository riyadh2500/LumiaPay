'use client'

import { useState, useEffect } from 'react'
import { Wallet, Loader2, CheckCircle, AlertCircle, RefreshCw, Copy, Check, ArrowDownLeft, ArrowUpRight, X } from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'

interface WalletInfo {
  id: string
  address: string
  blockchain: string
  usdcBalance: string
  eurcBalance?: string
  extraAddresses?: { blockchain: string; address: string }[]
}

type Modal = 'deposit' | 'withdraw' | null

export default function CircleWalletSetup() {
  const [wallet, setWallet] = useState<WalletInfo | null>(null)
  const [loading, setLoading] = useState(true)
  const [setting, setSetting] = useState(false)
  const [error, setError] = useState('')
  const [step, setStep] = useState<'loading' | 'no-wallet' | 'setting-up' | 'ready'>('loading')
  const [copied, setCopied] = useState(false)
  const [modal, setModal] = useState<Modal>(null)

  // Withdraw form
  const [withdrawAddress, setWithdrawAddress] = useState('')
  const [withdrawAmount, setWithdrawAmount] = useState('')
  const [withdrawing, setWithdrawing] = useState(false)
  const [withdrawError, setWithdrawError] = useState('')
  const [withdrawSuccess, setWithdrawSuccess] = useState(false)

  useEffect(() => { fetchWallet() }, [])

  async function fetchWallet() {
    setLoading(true)
    try {
      const res = await fetch('/api/circle/wallet')
      const data = await res.json()
      if (data.wallet) {
        setWallet(data.wallet)
        setStep('ready')
      } else {
        setStep('no-wallet')
      }
    } catch {
      setError('Failed to load wallet')
      setStep('no-wallet')
    } finally {
      setLoading(false)
    }
  }

  async function setupWallet() {
    setSetting(true)
    setError('')
    setStep('setting-up')
    try {
      const initRes = await fetch('/api/circle/init-user', { method: 'POST' })
      const initData = await initRes.json()
      if (!initRes.ok) { setError(initData.error || 'Setup failed'); setStep('no-wallet'); return }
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
    } catch (err: any) {
      setError(err?.message || 'Wallet setup failed')
      setStep('no-wallet')
    } finally {
      setSetting(false)
    }
  }

  async function handleWithdraw() {
    if (!wallet) return
    setWithdrawError('')
    setWithdrawing(true)
    setWithdrawSuccess(false)

    try {
      // 1. Create withdraw challenge
      const res = await fetch('/api/circle/withdraw', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          walletId: wallet.id,
          destinationAddress: withdrawAddress.trim(),
          amount: withdrawAmount,
        }),
      })
      const data = await res.json()
      if (!res.ok) { setWithdrawError(data.error || 'Withdraw failed'); return }

      // 2. Load SDK and execute challenge (user confirms with PIN)
      const { loadCircleSDK } = await import('@/lib/circle/sdk')
      const W3SSdk = await loadCircleSDK()
      const sdk = new W3SSdk({ appSettings: { appId: process.env.NEXT_PUBLIC_CIRCLE_APP_ID! } })
      await sdk.getDeviceId()
      sdk.setAuthentication({ userToken: data.userToken, encryptionKey: data.encryptionKey })

      await new Promise<void>((resolve, reject) => {
        sdk.execute(data.challengeId, (err: any) => { if (err) reject(err); else resolve() })
      })

      setWithdrawSuccess(true)
      setWithdrawAddress('')
      setWithdrawAmount('')

      // Refresh balance after 2s
      setTimeout(() => { fetchWallet(); setModal(null); setWithdrawSuccess(false) }, 2000)

    } catch (err: any) {
      setWithdrawError(err?.message || 'Withdraw failed')
    } finally {
      setWithdrawing(false)
    }
  }

  function copyAddress() {
    if (!wallet) return
    navigator.clipboard.writeText(wallet.address)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  // ── Loading ──
  if (step === 'loading') return (
    <div className="card" style={{ padding: '24px', display: 'flex', alignItems: 'center', gap: '12px' }}>
      <Loader2 size={18} style={{ animation: 'spin 1s linear infinite', color: 'var(--muted)' }} />
      <span style={{ fontSize: '14px', color: 'var(--muted)' }}>Loading your Circle wallet...</span>
      <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
    </div>
  )

  // ── No wallet ──
  if (step !== 'ready' || !wallet) return (
    <div className="card" style={{ padding: '32px 24px', textAlign: 'center' }}>
      <div style={{ width: '56px', height: '56px', borderRadius: '16px', background: 'var(--mint)', color: '#1d5c3a', display: 'grid', placeItems: 'center', margin: '0 auto 16px' }}>
        <Wallet size={26} strokeWidth={1.5} />
      </div>
      <h3 style={{ fontSize: '16px', fontWeight: 800, margin: '0 0 8px', color: 'var(--ink)' }}>
        {step === 'setting-up' ? 'Setting up your wallet...' : 'Create your Circle Wallet'}
      </h3>
      <p style={{ fontSize: '13px', color: 'var(--muted)', margin: '0 0 20px', maxWidth: '320px', marginLeft: 'auto', marginRight: 'auto' }}>
        {step === 'setting-up'
          ? 'Complete the setup in the Circle popup. Set a PIN to secure your wallet.'
          : 'A non-custodial Arc wallet will be created. You control the keys — LumiaPay never touches your funds.'}
      </p>
      {error && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 14px', background: '#ffe7e8', borderRadius: '10px', marginBottom: '16px', fontSize: '13px', color: 'var(--danger)' }}>
          <AlertCircle size={15} /> {error}
        </div>
      )}
      {step !== 'setting-up' && (
        <button onClick={setupWallet} disabled={setting} className="button lime" style={{ fontSize: '14px', padding: '12px 24px' }}>
          {setting ? <><Loader2 size={15} style={{ animation: 'spin 1s linear infinite' }} /> Setting up...</> : <><Wallet size={15} /> Create Wallet</>}
        </button>
      )}
      {step === 'setting-up' && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', color: 'var(--muted)', fontSize: '13px' }}>
          <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} /> Waiting for Circle popup...
        </div>
      )}
      <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
    </div>
  )

  // ── Wallet Ready ──
  return (
    <>
      <div className="card" style={{ padding: '24px' }}>

        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ width: '38px', height: '38px', borderRadius: '11px', background: 'var(--mint)', color: '#1d5c3a', display: 'grid', placeItems: 'center' }}>
              <Wallet size={18} />
            </div>
            <div>
              <div style={{ fontSize: '14px', fontWeight: 800, color: 'var(--ink)' }}>Circle Wallet</div>
              <div style={{ fontSize: '11px', color: 'var(--muted)' }}>Multi-chain · Non-custodial</div>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span className="dev-badge dev-badge-green">
              <CheckCircle size={11} style={{ marginRight: '4px' }} /> Active
            </span>
            <button onClick={fetchWallet} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted)', padding: '4px' }}>
              <RefreshCw size={14} />
            </button>
          </div>
        </div>

        {/* Balance */}
        <div style={{ padding: '20px', background: 'var(--canvas)', borderRadius: '14px', border: '1px solid var(--line)', marginBottom: '16px', textAlign: 'center' }}>
          <div style={{ fontSize: '11px', color: 'var(--muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '8px' }}>
            Total Balance · All Chains
          </div>
          <div style={{ fontSize: '36px', fontWeight: 800, letterSpacing: '-1.5px', color: 'var(--ink)', marginBottom: '4px' }}>
            ${parseFloat(wallet.usdcBalance || '0').toFixed(2)}
          </div>
          <div style={{ fontSize: '12px', color: 'var(--muted)', marginBottom: wallet.eurcBalance && parseFloat(wallet.eurcBalance) > 0 ? '8px' : '0' }}>USDC across all chains</div>
          {wallet.eurcBalance && parseFloat(wallet.eurcBalance) > 0 && (
            <div style={{ fontSize: '14px', fontWeight: 700, color: '#7c3aed' }}>
              + €{parseFloat(wallet.eurcBalance).toFixed(2)} EURC
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '16px' }}>
          <button
            onClick={() => setModal('deposit')}
            className="button secondary"
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '12px', fontSize: '14px', fontWeight: 700 }}
          >
            <ArrowDownLeft size={16} /> Deposit
          </button>
          <button
            onClick={() => { setModal('withdraw'); setWithdrawError(''); setWithdrawSuccess(false) }}
            className="button lime"
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '12px', fontSize: '14px', fontWeight: 700 }}
          >
            <ArrowUpRight size={16} /> Withdraw
          </button>
        </div>

        {/* Address */}
        <div style={{ padding: '12px 14px', background: 'var(--canvas)', borderRadius: '10px', border: '1px solid var(--line)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px' }}>
          <div style={{ overflow: 'hidden' }}>
            <div style={{ fontSize: '11px', color: 'var(--muted)', marginBottom: '3px', fontWeight: 700, textTransform: 'uppercase' }}>EVM Address</div>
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

        {/* Extra addresses (e.g. Aptos) */}
        {wallet.extraAddresses && wallet.extraAddresses.length > 0 && wallet.extraAddresses.map((extra) => (
          <div key={extra.blockchain} style={{ padding: '12px 14px', background: 'var(--canvas)', borderRadius: '10px', border: '1px solid var(--line)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px' }}>
            <div style={{ overflow: 'hidden' }}>
              <div style={{ fontSize: '11px', color: 'var(--muted)', marginBottom: '3px', fontWeight: 700, textTransform: 'uppercase' }}>
                {extra.blockchain.replace('-TESTNET', '').replace('-', ' ')} Address
              </div>
              <div style={{ fontFamily: 'DM Mono, monospace', fontSize: '12px', color: 'var(--ink)', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {extra.address}
              </div>
            </div>
            <button
              onClick={() => { navigator.clipboard.writeText(extra.address); setCopied(true); setTimeout(() => setCopied(false), 2000); }}
              className="button secondary"
              style={{ padding: '8px 12px', fontSize: '12px', flexShrink: 0, display: 'flex', alignItems: 'center', gap: '5px' }}
            >
              <Copy size={13} /> Copy
            </button>
          </div>
        ))}
      </div>

      {/* ── Deposit Modal ── */}
      {modal === 'deposit' && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }}>
          <div className="card" style={{ padding: '28px', maxWidth: '400px', width: '100%', position: 'relative' }}>
            <button onClick={() => setModal(null)} style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted)' }}>
              <X size={18} />
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
              <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'var(--mint)', color: '#1d5c3a', display: 'grid', placeItems: 'center' }}>
                <ArrowDownLeft size={18} />
              </div>
              <div>
                <div style={{ fontSize: '15px', fontWeight: 800, color: 'var(--ink)' }}>Deposit USDC</div>
                <div style={{ fontSize: '12px', color: 'var(--muted)' }}>Send USDC to this address on Arc Testnet</div>
              </div>
            </div>

            {/* QR Code */}
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '20px' }}>
              <div style={{ padding: '16px', background: 'white', borderRadius: '14px', border: '1px solid var(--line)' }}>
                <QRCodeSVG value={wallet.address} size={180} />
              </div>
            </div>

            {/* Address */}
            <div style={{ padding: '12px 14px', background: 'var(--canvas)', borderRadius: '10px', border: '1px solid var(--line)', marginBottom: '16px' }}>
              <div style={{ fontSize: '11px', color: 'var(--muted)', marginBottom: '4px', fontWeight: 700, textTransform: 'uppercase' }}>Your Arc Wallet Address</div>
              <div style={{ fontFamily: 'DM Mono, monospace', fontSize: '12px', color: 'var(--ink)', wordBreak: 'break-all', fontWeight: 600 }}>
                {wallet.address}
              </div>
            </div>

            <button onClick={copyAddress} className="button secondary" style={{ width: '100%', justifyContent: 'center', gap: '8px', marginBottom: '12px' }}>
              {copied ? <><Check size={14} /> Copied!</> : <><Copy size={14} /> Copy Address</>}
            </button>

            {/* Info */}
            <div className="dev-info-box">
              <AlertCircle size={14} style={{ flexShrink: 0, color: '#2563eb' }} />
              <p style={{ fontSize: '12px', color: 'var(--ink)', margin: 0, lineHeight: 1.5 }}>
                Send <strong>USDC only</strong> on <strong>Arc Testnet</strong>. Get free test USDC from{' '}
                <a href="https://faucet.circle.com" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent)', fontWeight: 700 }}>
                  faucet.circle.com →
                </a>
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ── Withdraw Modal ── */}
      {modal === 'withdraw' && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }}>
          <div className="card" style={{ padding: '28px', maxWidth: '420px', width: '100%', position: 'relative' }}>
            <button onClick={() => { setModal(null); setWithdrawError(''); setWithdrawSuccess(false) }} style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted)' }}>
              <X size={18} />
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '24px' }}>
              <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: '#c8ff70', color: '#1d5c3a', display: 'grid', placeItems: 'center' }}>
                <ArrowUpRight size={18} />
              </div>
              <div>
                <div style={{ fontSize: '15px', fontWeight: 800, color: 'var(--ink)' }}>Withdraw USDC</div>
                <div style={{ fontSize: '12px', color: 'var(--muted)' }}>Available: <strong style={{ color: 'var(--ink)' }}>${parseFloat(wallet.usdcBalance || '0').toFixed(2)} USDC</strong></div>
              </div>
            </div>

            {withdrawSuccess ? (
              <div style={{ textAlign: 'center', padding: '20px 0' }}>
                <div style={{ width: '56px', height: '56px', borderRadius: '50%', background: '#dff8e9', color: '#16a34a', display: 'grid', placeItems: 'center', margin: '0 auto 16px' }}>
                  <CheckCircle size={28} />
                </div>
                <div style={{ fontSize: '16px', fontWeight: 800, color: 'var(--ink)', marginBottom: '6px' }}>Withdraw Successful!</div>
                <div style={{ fontSize: '13px', color: 'var(--muted)' }}>Transaction submitted to Arc Network</div>
              </div>
            ) : (
              <>
                {/* Destination */}
                <div style={{ marginBottom: '16px' }}>
                  <label style={{ fontSize: '12px', fontWeight: 700, color: 'var(--ink)', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', marginBottom: '8px' }}>
                    Destination Address
                  </label>
                  <input
                    type="text"
                    value={withdrawAddress}
                    onChange={e => setWithdrawAddress(e.target.value)}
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
                      value={withdrawAmount}
                      onChange={e => setWithdrawAmount(e.target.value)}
                      placeholder="0.00"
                      min="0.01"
                      step="0.01"
                      style={{ width: '100%', padding: '11px 60px 11px 14px', borderRadius: '10px', border: '1.5px solid var(--line)', background: 'var(--canvas)', color: 'var(--ink)', fontSize: '14px', fontWeight: 700, boxSizing: 'border-box', outline: 'none' }}
                    />
                    <span style={{ position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)', fontSize: '13px', fontWeight: 700, color: 'var(--muted)' }}>USDC</span>
                  </div>
                  <button
                    onClick={() => setWithdrawAmount(wallet.usdcBalance)}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--accent)', fontSize: '12px', fontWeight: 700, marginTop: '6px', padding: 0 }}
                  >
                    Use max (${parseFloat(wallet.usdcBalance || '0').toFixed(2)})
                  </button>
                </div>

                {withdrawError && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 14px', background: '#ffe7e8', borderRadius: '10px', marginBottom: '16px', fontSize: '13px', color: 'var(--danger)' }}>
                    <AlertCircle size={14} /> {withdrawError}
                  </div>
                )}

                {/* Info */}
                <div className="dev-info-box" style={{ marginBottom: '16px' }}>
                  <AlertCircle size={14} style={{ flexShrink: 0, color: '#2563eb' }} />
                  <p style={{ fontSize: '12px', color: 'var(--ink)', margin: 0, lineHeight: 1.5 }}>
                    You will be asked to confirm with your Circle PIN. Make sure you are on <strong>Arc Testnet</strong>.
                  </p>
                </div>

                <button
                  onClick={handleWithdraw}
                  disabled={withdrawing || !withdrawAddress || !withdrawAmount}
                  className="button lime"
                  style={{ width: '100%', justifyContent: 'center', fontSize: '14px', padding: '13px', gap: '8px', opacity: (!withdrawAddress || !withdrawAmount) ? 0.6 : 1 }}
                >
                  {withdrawing
                    ? <><Loader2 size={15} style={{ animation: 'spin 1s linear infinite' }} /> Waiting for PIN...</>
                    : <><ArrowUpRight size={15} /> Withdraw {withdrawAmount ? `${withdrawAmount} USDC` : ''}</>}
                </button>
              </>
            )}
          </div>
        </div>
      )}

      <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
    </>
  )
}
