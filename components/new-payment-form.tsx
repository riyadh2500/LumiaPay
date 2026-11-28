'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { TOKEN_LIST } from '@/lib/tokens'
import { Plus, Wallet, AlertCircle } from 'lucide-react'

// Chains that support EURC
const EURC_CHAINS = [
  { name: 'Arc',       logo: '/chains/arc.webp'      },
  { name: 'Ethereum',  logo: '/chains/ethereum.png'  },
  { name: 'Base',      logo: '/chains/base.jpeg'     },
  { name: 'Avalanche', logo: '/chains/avalanche.png' },
]

// Chains that do NOT support EURC
const EURC_UNSUPPORTED = [
  { name: 'Arbitrum', logo: '/chains/arbitrum.png' },
  { name: 'Optimism', logo: '/chains/optimism.png' },
  { name: 'Polygon',  logo: '/chains/polygon.png'  },
  { name: 'Monad',    logo: '/chains/monad.png'    },
]

export default function NewPaymentForm() {
  const router = useRouter()
  const [label, setLabel] = useState('')
  const [amount, setAmount] = useState('')
  const [currency, setCurrency] = useState('USDC')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [walletAddress, setWalletAddress] = useState('')
  const [walletLoading, setWalletLoading] = useState(true)

  useEffect(() => {
    const isDisconnected = localStorage.getItem('circle_wallet_disconnected') === 'true'
    if (!isDisconnected) loadWallet()
    else setWalletLoading(false)

    function onConnect() { loadWallet() }
    function onDisconnect() { setWalletAddress('') }
    window.addEventListener('circle_wallet_connected', onConnect)
    window.addEventListener('circle_wallet_disconnected', onDisconnect)
    return () => {
      window.removeEventListener('circle_wallet_connected', onConnect)
      window.removeEventListener('circle_wallet_disconnected', onDisconnect)
    }
  }, [])

  async function loadWallet() {
    setWalletLoading(true)
    try {
      const res = await fetch('/api/circle/wallet')
      const data = await res.json()
      if (data.wallet?.address) setWalletAddress(data.wallet.address)
    } catch {}
    finally { setWalletLoading(false) }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!walletAddress) { setError('Connect your Circle Wallet first.'); return }
    setError('')
    setLoading(true)
    try {
      const res = await fetch('/api/payments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ label, amount, currency }),
      })
      const data = await res.json()
      if (!res.ok) { setError(data.error ?? 'Something went wrong.'); setLoading(false); return }
      router.push(`/pay/${data.id}`)
    } catch {
      setError('Network error. Please try again.')
      setLoading(false)
    }
  }

  return (
    <form className="card form-card" onSubmit={handleSubmit}>
      {error && <div className="alert">{error}</div>}

      {/* Wallet address */}
      <div className="field">
        <label>Receive payment to</label>
        {walletLoading ? (
          <div style={{ padding: '10px 14px', background: 'var(--canvas)', borderRadius: '10px', border: '1.5px solid var(--line)', fontSize: '13px', color: 'var(--muted)' }}>
            Loading wallet...
          </div>
        ) : walletAddress ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 14px', background: 'var(--canvas)', borderRadius: '10px', border: '1.5px solid #bbf7d0' }}>
            <div style={{ width: '28px', height: '28px', borderRadius: '8px', background: '#dcfce7', display: 'grid', placeItems: 'center', flexShrink: 0 }}>
              <Wallet size={15} color="#16a34a" />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', marginBottom: '2px' }}>Circle Wallet · Arc, ETH, ARB, Base, OP, Polygon, AVAX, Monad</div>
              <div style={{ fontFamily: 'DM Mono, monospace', fontSize: '12px', color: 'var(--ink)', fontWeight: 600 }}>
                {walletAddress.slice(0, 12)}...{walletAddress.slice(-8)}
              </div>
            </div>
            <div style={{ fontSize: '11px', color: '#16a34a', fontWeight: 700, background: '#f0fdf4', padding: '3px 8px', borderRadius: '20px', border: '1px solid #bbf7d0', flexShrink: 0 }}>● Connected</div>
          </div>
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 14px', background: '#ffe7e8', borderRadius: '10px', border: '1.5px solid #fecaca', fontSize: '13px', color: 'var(--danger)', fontWeight: 600 }}>
            <AlertCircle size={15} />
            No wallet connected — click <strong>Connect Wallet</strong> in the top bar.
          </div>
        )}
      </div>

      <div className="field-grid">
        <div className="field" style={{ gridColumn: '1 / -1' }}>
          <label htmlFor="label">Payment label</label>
          <input
            id="label" type="text" required maxLength={200}
            placeholder="e.g. Invoice #1042 or Order #8821"
            value={label} onChange={e => setLabel(e.target.value)}
          />
          <span className="hint">Shown to your customer on the checkout page.</span>
        </div>

        <div className="field">
          <label htmlFor="amount">Amount</label>
          <input
            id="amount" type="text" inputMode="decimal" required
            pattern="^\d+(\.\d+)?$" placeholder="0.00"
            value={amount} onChange={e => setAmount(e.target.value)}
          />
        </div>

        <div className="field">
          <label htmlFor="currency">Token</label>
          <select id="currency" value={currency} onChange={e => setCurrency(e.target.value)}>
            {TOKEN_LIST.map(t => (
              <option key={t.symbol} value={t.symbol}>{t.symbol} — {t.name}</option>
            ))}
          </select>

          {/* EURC supported chains info — only show when EURC selected */}
          {currency === 'EURC' && (
            <div style={{ marginTop: '12px' }}>
              <div style={{ fontSize: '11px', fontWeight: 700, color: '#16a34a', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '6px' }}>
                ✓ EURC supported on
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '10px' }}>
                {EURC_CHAINS.map(c => (
                  <div key={c.name} style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '4px 10px', borderRadius: '20px', border: '1.5px solid #bbf7d0', background: '#f0fdf4', fontSize: '12px', fontWeight: 600, color: '#15803d' }}>
                    <img src={c.logo} alt={c.name} style={{ width: '15px', height: '15px', borderRadius: '50%', objectFit: 'cover' }} />
                    {c.name}
                  </div>
                ))}
              </div>
              <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '6px' }}>
                ✗ EURC not supported on
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {EURC_UNSUPPORTED.map(c => (
                  <div key={c.name} style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '4px 10px', borderRadius: '20px', border: '1.5px solid var(--line)', background: 'var(--canvas)', fontSize: '12px', fontWeight: 600, color: 'var(--muted)' }}>
                    <img src={c.logo} alt={c.name} style={{ width: '15px', height: '15px', borderRadius: '50%', objectFit: 'cover', opacity: 0.5 }} />
                    {c.name}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="hint" style={{ marginBottom: 20 }}>
        Payment links expire after <strong>15 minutes</strong>. The exact token amount is locked in at creation time.
      </div>

      <button type="submit" className="button lime" disabled={loading || !walletAddress} style={{ minWidth: 180 }}>
        {loading ? 'Creating…' : <><Plus size={15} /> Create payment link</>}
      </button>
    </form>
  )
}
