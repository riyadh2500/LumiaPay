'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { TOKEN_LIST } from '@/lib/tokens'
import { Plus, Wallet, AlertCircle } from 'lucide-react'
import { CHAINS, ChainId } from '@/lib/chains/config'

// All supported chains with their token support
const SUPPORTED_CHAINS = [
  { id: 'arc-testnet',    name: 'Arc Testnet',      logo: '/chains/arc.webp',      usdc: true,  eurc: true  },
  { id: 'eth-sepolia',    name: 'Ethereum Sepolia', logo: '/chains/ethereum.png',  usdc: true,  eurc: true  },
  { id: 'arb-sepolia',    name: 'Arbitrum Sepolia', logo: '/chains/arbitrum.png',  usdc: true,  eurc: false },
  { id: 'base-sepolia',   name: 'Base Sepolia',     logo: '/chains/base.jpeg',     usdc: true,  eurc: true  },
  { id: 'op-sepolia',     name: 'Optimism Sepolia', logo: '/chains/optimism.png',  usdc: true,  eurc: false },
  { id: 'matic-amoy',     name: 'Polygon Amoy',     logo: '/chains/polygon.png',   usdc: true,  eurc: false },
  { id: 'avax-fuji',      name: 'Avalanche Fuji',   logo: '/chains/avalanche.png', usdc: true,  eurc: true  },
  { id: 'monad-testnet',  name: 'Monad Testnet',    logo: '/chains/monad.png',     usdc: true,  eurc: false },
] as const

export default function NewPaymentForm() {
  const router = useRouter()
  const [label, setLabel] = useState('')
  const [amount, setAmount] = useState('')
  const [chainId, setChainId] = useState<string>('') // No default - user must select
  const [currency, setCurrency] = useState('USDC')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [walletAddress, setWalletAddress] = useState('')
  const [walletLoading, setWalletLoading] = useState(true)

  // Get available tokens for selected chain
  const selectedChain = SUPPORTED_CHAINS.find(c => c.id === chainId)
  const availableTokens = selectedChain
    ? TOKEN_LIST.filter(t => {
        if (t.symbol === 'USDC') return selectedChain.usdc
        if (t.symbol === 'EURC') return selectedChain.eurc
        return false
      })
    : TOKEN_LIST

  // Auto-switch to USDC if EURC not supported on selected chain
  useEffect(() => {
    if (currency === 'EURC' && selectedChain && !selectedChain.eurc) {
      setCurrency('USDC')
    }
  }, [chainId, currency, selectedChain])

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
    if (!chainId) { setError('Please select a blockchain network.'); return }
    setError('')
    setLoading(true)
    
    // Debug log before sending
    console.log('🚀 Creating payment with:', {
      label,
      amount,
      currency,
      chain_id: chainId,
      chainName: selectedChain?.name
    });
    
    try {
      const res = await fetch('/api/payments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ label, amount, currency, chain_id: chainId }),
      })
      const data = await res.json()
      
      console.log('✅ Payment created:', data);
      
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
          <label htmlFor="chain">Blockchain Network</label>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            {selectedChain && chainId && (
              <div style={{ 
                width: '32px', 
                height: '32px', 
                borderRadius: '50%',
                overflow: 'hidden',
                border: '2px solid var(--line)',
                flexShrink: 0,
                background: '#f1f5f9',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img 
                  src={selectedChain.logo} 
                  alt={selectedChain.name}
                  style={{ 
                    width: '100%', 
                    height: '100%', 
                    objectFit: 'cover'
                  }}
                />
              </div>
            )}
            <select 
              id="chain" 
              value={chainId} 
              onChange={e => setChainId(e.target.value)}
              style={{ flex: 1 }}
              required
            >
              <option value="" disabled>Select Network</option>
              {SUPPORTED_CHAINS.map(chain => (
                <option key={chain.id} value={chain.id}>
                  {chain.name}
                </option>
              ))}
            </select>
          </div>
          <span className="hint">Customer will pay on this network.</span>
        </div>

        <div className="field">
          <label htmlFor="currency">Token</label>
          <select id="currency" value={currency} onChange={e => setCurrency(e.target.value)}>
            {availableTokens.map(t => (
              <option key={t.symbol} value={t.symbol}>{t.symbol} — {t.name}</option>
            ))}
          </select>
          {selectedChain && !selectedChain.eurc && currency === 'USDC' && (
            <span className="hint" style={{ color: 'var(--muted)' }}>
              ℹ️ {selectedChain.name} supports USDC only
            </span>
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
