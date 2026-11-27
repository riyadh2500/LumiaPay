'use client'

import { useState, useEffect } from 'react'
import { Loader2, RefreshCw, Wallet, AlertCircle, ExternalLink } from 'lucide-react'

interface ChainInfo {
  id: string
  name: string
  shortName: string
  logo: string
  color: string
  eurc: boolean
}

interface PortfolioItem {
  chain: ChainInfo
  walletId: string
  address: string
  usdcBalance: string
  eurcBalance: string | null
}

interface PortfolioData {
  portfolio: PortfolioItem[]
  totalUsdc: string
  totalEurc: string
}

export default function PortfolioView() {
  const [data, setData] = useState<PortfolioData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => { fetchPortfolio() }, [])

  async function fetchPortfolio() {
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/circle/portfolio')
      const json = await res.json()
      if (!res.ok) {
        setError(json.error || 'Failed to load portfolio')
        return
      }
      setData(json)
    } catch {
      setError('Failed to load portfolio')
    } finally {
      setLoading(false)
    }
  }

  // ── Loading ──
  if (loading) {
    return (
      <div style={{ marginTop: '24px' }}>
        {/* Summary skeleton */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '24px' }}>
          {[0, 1].map(i => (
            <div key={i} className="card" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '12px' }}>
              <Loader2 size={18} style={{ animation: 'spin 1s linear infinite', color: 'var(--muted)' }} />
              <span style={{ fontSize: '13px', color: 'var(--muted)' }}>Loading...</span>
            </div>
          ))}
        </div>
        <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
      </div>
    )
  }

  // ── Error / No wallet ──
  if (error || !data) {
    return (
      <div className="card" style={{ padding: '48px 24px', textAlign: 'center', marginTop: '24px' }}>
        <div style={{ width: '56px', height: '56px', borderRadius: '16px', background: 'var(--mint)', color: '#1d5c3a', display: 'grid', placeItems: 'center', margin: '0 auto 16px' }}>
          <Wallet size={26} strokeWidth={1.5} />
        </div>
        <h3 style={{ fontSize: '16px', fontWeight: 800, color: 'var(--ink)', marginBottom: '8px' }}>
          No Circle Wallet Connected
        </h3>
        <p style={{ fontSize: '13px', color: 'var(--muted)', maxWidth: '320px', margin: '0 auto 20px' }}>
          Connect your Circle Wallet from the top bar to see your portfolio balances across all chains.
        </p>
        {error && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 14px', background: '#ffe7e8', borderRadius: '10px', marginBottom: '16px', fontSize: '13px', color: 'var(--danger)', maxWidth: '400px', margin: '0 auto 16px' }}>
            <AlertCircle size={14} /> {error}
          </div>
        )}
        <button onClick={fetchPortfolio} className="button secondary" style={{ fontSize: '13px', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
          <RefreshCw size={14} /> Try Again
        </button>
      </div>
    )
  }

  const hasAnyBalance = data.portfolio.some(
    item => parseFloat(item.usdcBalance) > 0 || parseFloat(item.eurcBalance || '0') > 0
  )

  return (
    <div style={{ marginTop: '24px' }}>

      {/* ── Summary Cards ── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '28px' }}>
        {/* Total USDC */}
        <div className="card" style={{ padding: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
            <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Total USDC
            </span>
            <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: '#dff0ff', color: '#1d71e8', display: 'grid', placeItems: 'center', fontSize: '14px', fontWeight: 800 }}>
              $
            </div>
          </div>
          <div style={{ fontSize: '30px', fontWeight: 800, letterSpacing: '-1.2px', color: 'var(--ink)' }}>
            ${data.totalUsdc}
          </div>
          <div style={{ fontSize: '12px', color: 'var(--muted)', marginTop: '4px' }}>
            Across {data.portfolio.length} chains
          </div>
        </div>

        {/* Total EURC */}
        <div className="card" style={{ padding: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
            <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Total EURC
            </span>
            <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: '#ede9fe', color: '#7c3aed', display: 'grid', placeItems: 'center', fontSize: '14px', fontWeight: 800 }}>
              €
            </div>
          </div>
          <div style={{ fontSize: '30px', fontWeight: 800, letterSpacing: '-1.2px', color: 'var(--ink)' }}>
            €{data.totalEurc}
          </div>
          <div style={{ fontSize: '12px', color: 'var(--muted)', marginTop: '4px' }}>
            On EURC-supported chains
          </div>
        </div>
      </div>

      {/* ── Chain Balances ── */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
        <h2 style={{ fontSize: '15px', fontWeight: 800, color: 'var(--ink)', margin: 0 }}>
          Chain Balances
        </h2>
        <button
          onClick={fetchPortfolio}
          style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted)', display: 'flex', alignItems: 'center', gap: '5px', fontSize: '12px', fontWeight: 700 }}
        >
          <RefreshCw size={13} /> Refresh
        </button>
      </div>

      {data.portfolio.length === 0 ? (
        <div className="card" style={{ padding: '40px 24px', textAlign: 'center' }}>
          <p style={{ color: 'var(--muted)', fontSize: '14px' }}>
            No wallets found. Create wallets from the Circle Wallet widget in the top bar.
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {data.portfolio.map((item) => {
            const usdcAmt = parseFloat(item.usdcBalance || '0')
            const eurcAmt = parseFloat(item.eurcBalance || '0')
            const hasBalance = usdcAmt > 0 || eurcAmt > 0
            const explorerBase = item.chain.id === 'ARC-TESTNET'
              ? 'https://explorer.testnet.arc.io/address/'
              : item.chain.id === 'ETH-SEPOLIA'
              ? 'https://sepolia.etherscan.io/address/'
              : item.chain.id === 'BASE-SEPOLIA'
              ? 'https://sepolia.basescan.org/address/'
              : item.chain.id === 'ARB-SEPOLIA'
              ? 'https://sepolia.arbiscan.io/address/'
              : item.chain.id === 'AVAX-FUJI'
              ? 'https://testnet.snowtrace.io/address/'
              : item.chain.id === 'OP-SEPOLIA'
              ? 'https://sepolia-optimism.etherscan.io/address/'
              : item.chain.id === 'MATIC-AMOY'
              ? 'https://amoy.polygonscan.com/address/'
              : '#'

            return (
              <div
                key={item.chain.id}
                className="card"
                style={{
                  padding: '16px 20px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '14px',
                  opacity: hasBalance ? 1 : 0.7,
                }}
              >
                {/* Chain logo */}
                <div style={{
                  width: '42px', height: '42px', borderRadius: '12px',
                  background: item.chain.color + '20',
                  border: `1.5px solid ${item.chain.color}40`,
                  display: 'grid', placeItems: 'center',
                  fontSize: '20px', flexShrink: 0,
                }}>
                  {item.chain.logo}
                </div>

                {/* Chain info */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                    <span style={{ fontSize: '14px', fontWeight: 800, color: 'var(--ink)' }}>
                      {item.chain.name}
                    </span>
                    <span className="dev-badge dev-badge-gray" style={{ fontSize: '10px' }}>
                      Testnet
                    </span>
                    {item.chain.eurc && (
                      <span style={{ fontSize: '10px', fontWeight: 700, color: '#7c3aed', background: '#ede9fe', padding: '1px 6px', borderRadius: '20px', border: '1px solid #e9d5ff' }}>
                        EURC
                      </span>
                    )}
                  </div>
                  <div style={{ fontFamily: 'DM Mono, monospace', fontSize: '11px', color: 'var(--muted)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    {item.address.slice(0, 8)}...{item.address.slice(-6)}
                    {explorerBase !== '#' && (
                      <a href={`${explorerBase}${item.address}`} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--muted)', display: 'flex' }}>
                        <ExternalLink size={10} />
                      </a>
                    )}
                  </div>
                </div>

                {/* Balances */}
                <div style={{ textAlign: 'right', flexShrink: 0 }}>
                  <div style={{ fontSize: '15px', fontWeight: 800, color: 'var(--ink)', marginBottom: '3px' }}>
                    ${usdcAmt.toFixed(2)} <span style={{ fontSize: '11px', color: 'var(--muted)', fontWeight: 600 }}>USDC</span>
                  </div>
                  {item.chain.eurc && (
                    <div style={{ fontSize: '13px', fontWeight: 600, color: '#7c3aed' }}>
                      €{eurcAmt.toFixed(2)} <span style={{ fontSize: '11px', color: 'var(--muted)', fontWeight: 600 }}>EURC</span>
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Info note */}
      <div className="dev-info-box" style={{ marginTop: '20px' }}>
        <AlertCircle size={14} style={{ flexShrink: 0, color: '#2563eb' }} />
        <p style={{ fontSize: '12px', color: 'var(--ink)', margin: 0, lineHeight: 1.6 }}>
          Balances shown are from your <strong>Circle Wallet</strong> across all supported testnet chains.
          Get free test USDC from{' '}
          <a href="https://faucet.circle.com" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent)', fontWeight: 700 }}>
            faucet.circle.com →
          </a>
        </p>
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
    </div>
  )
}
