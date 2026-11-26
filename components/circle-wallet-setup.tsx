'use client'

import { useState, useEffect } from 'react'
import { Wallet, Loader2, CheckCircle, AlertCircle, RefreshCw } from 'lucide-react'

interface WalletInfo {
  id: string
  address: string
  blockchain: string
  usdcBalance: string
}

export default function CircleWalletSetup() {
  const [wallet, setWallet] = useState<WalletInfo | null>(null)
  const [loading, setLoading] = useState(true)
  const [setting, setSetting] = useState(false)
  const [error, setError] = useState('')
  const [step, setStep] = useState<'loading' | 'no-wallet' | 'setting-up' | 'ready'>('loading')

  useEffect(() => {
    fetchWallet()
  }, [])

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
      // 1. Init user + get challenge
      const initRes = await fetch('/api/circle/init-user', { method: 'POST' })
      const initData = await initRes.json()

      if (!initRes.ok) {
        setError(initData.error || 'Setup failed')
        setStep('no-wallet')
        return
      }

      if (!initData.needsSetup) {
        // Wallet already exists
        await fetchWallet()
        return
      }

      // 2. Load Circle Web SDK (browser-only, lazy)
      let W3SSdk: any
      try {
        const { loadCircleSDK } = await import('@/lib/circle/sdk')
        W3SSdk = await loadCircleSDK()
      } catch {
        setError('Circle SDK failed to load. Please refresh and try again.')
        setStep('no-wallet')
        return
      }
      const sdk = new W3SSdk({
        appSettings: { appId: process.env.NEXT_PUBLIC_CIRCLE_APP_ID! }
      })

      // Must call getDeviceId first
      await sdk.getDeviceId()

      // 3. Set auth and execute challenge (user sets PIN)
      sdk.setAuthentication({
        userToken: initData.userToken,
        encryptionKey: initData.encryptionKey,
      })

      await new Promise<void>((resolve, reject) => {
        sdk.execute(initData.challengeId, (err: any, result: any) => {
          if (err) reject(err)
          else resolve()
        })
      })

      // 4. Fetch wallet after setup
      await fetchWallet()

    } catch (err: any) {
      console.error('[CircleWalletSetup]', err)
      setError(err?.message || 'Wallet setup failed')
      setStep('no-wallet')
    } finally {
      setSetting(false)
    }
  }

  if (step === 'loading') {
    return (
      <div className="card" style={{ padding: '24px', display: 'flex', alignItems: 'center', gap: '12px' }}>
        <Loader2 size={18} style={{ animation: 'spin 1s linear infinite', color: 'var(--muted)' }} />
        <span style={{ fontSize: '14px', color: 'var(--muted)' }}>Loading your Circle wallet...</span>
        <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
      </div>
    )
  }

  if (step === 'ready' && wallet) {
    return (
      <div className="card" style={{ padding: '20px' }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'var(--mint)', color: '#1d5c3a', display: 'grid', placeItems: 'center' }}>
              <Wallet size={18} />
            </div>
            <div>
              <div style={{ fontSize: '13px', fontWeight: 800, color: 'var(--ink)' }}>Circle Wallet</div>
              <div style={{ fontSize: '11px', color: 'var(--muted)' }}>Arc Testnet · Non-custodial</div>
            </div>
          </div>
          <span className="dev-badge dev-badge-green">
            <CheckCircle size={11} style={{ marginRight: '4px' }} /> Active
          </span>
        </div>

        {/* Balance */}
        <div style={{ padding: '16px', background: 'var(--canvas)', borderRadius: '12px', border: '1px solid var(--line)', marginBottom: '12px', textAlign: 'center' }}>
          <div style={{ fontSize: '11px', color: 'var(--muted)', fontWeight: 700, textTransform: 'uppercase', marginBottom: '6px' }}>USDC Balance</div>
          <div style={{ fontSize: '28px', fontWeight: 800, letterSpacing: '-1px', color: 'var(--ink)' }}>
            ${parseFloat(wallet.usdcBalance || '0').toFixed(2)}
          </div>
          <div style={{ fontSize: '11px', color: 'var(--muted)', marginTop: '2px' }}>USDC on Arc Testnet</div>
        </div>

        {/* Address */}
        <div style={{ padding: '10px 14px', background: 'var(--canvas)', borderRadius: '10px', border: '1px solid var(--line)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontSize: '11px', color: 'var(--muted)', marginBottom: '2px' }}>Wallet Address</div>
            <div style={{ fontFamily: 'DM Mono, monospace', fontSize: '12px', color: 'var(--ink)', fontWeight: 600 }}>
              {wallet.address.slice(0, 10)}...{wallet.address.slice(-8)}
            </div>
          </div>
          <button
            onClick={() => { navigator.clipboard.writeText(wallet.address) }}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted)', fontSize: '12px' }}
          >
            Copy
          </button>
        </div>

        <button
          onClick={fetchWallet}
          style={{ marginTop: '10px', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted)', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '4px' }}
        >
          <RefreshCw size={12} /> Refresh balance
        </button>
      </div>
    )
  }

  // No wallet / setting up
  return (
    <div className="card" style={{ padding: '24px', textAlign: 'center' }}>
      <div style={{ width: '56px', height: '56px', borderRadius: '16px', background: 'var(--mint)', color: '#1d5c3a', display: 'grid', placeItems: 'center', margin: '0 auto 16px' }}>
        <Wallet size={26} strokeWidth={1.5} />
      </div>

      <h3 style={{ fontSize: '16px', fontWeight: 800, margin: '0 0 8px', color: 'var(--ink)' }}>
        {step === 'setting-up' ? 'Setting up your wallet...' : 'Create your Circle Wallet'}
      </h3>
      <p style={{ fontSize: '13px', color: 'var(--muted)', margin: '0 0 20px', maxWidth: '320px', marginLeft: 'auto', marginRight: 'auto' }}>
        {step === 'setting-up'
          ? 'Please complete the setup in the Circle popup. Set a PIN to secure your wallet.'
          : 'A non-custodial Arc wallet will be created for you. You control the keys — LumiaPay never touches your funds.'}
      </p>

      {error && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 14px', background: '#ffe7e8', borderRadius: '10px', marginBottom: '16px', fontSize: '13px', color: 'var(--danger)' }}>
          <AlertCircle size={15} /> {error}
        </div>
      )}

      {step !== 'setting-up' && (
        <button
          onClick={setupWallet}
          disabled={setting}
          className="button lime"
          style={{ fontSize: '14px', padding: '12px 24px' }}
        >
          {setting
            ? <><Loader2 size={15} style={{ animation: 'spin 1s linear infinite' }} /> Setting up...</>
            : <><Wallet size={15} /> Create Wallet</>}
        </button>
      )}

      {step === 'setting-up' && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', color: 'var(--muted)', fontSize: '13px' }}>
          <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} />
          Waiting for Circle popup...
        </div>
      )}

      <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
    </div>
  )
}
