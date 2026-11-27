'use client'

import { useState, useEffect } from 'react'
import { Loader2, RefreshCw, Wallet, AlertCircle, ExternalLink } from 'lucide-react'

interface ChainInfo {
  id: string
  name: string
  shortName: string
  color: string
  eurc: boolean
}

interface PortfolioItem {
  chain: ChainInfo
  walletId: string | null
  address: string | null
  usdcBalance: string
  eurcBalance: string | null
  hasWallet: boolean
}

interface PortfolioData {
  portfolio: PortfolioItem[]
  totalUsdc: string
  totalEurc: string
  walletCount: number
}

// Chain logo components using inline SVGs / branded symbols
function ChainLogo({ chainId, color }: { chainId: string; color: string }) {
  const size = 22

  const logos: Record<string, React.ReactNode> = {
    'ARC-TESTNET': (
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
        <polygon points="16,2 30,26 2,26" stroke={color} strokeWidth="2.5" fill="none"/>
        <polygon points="16,10 24,24 8,24" fill={color} opacity="0.6"/>
      </svg>
    ),
    'ETH-SEPOLIA': (
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
        <path d="M16 2L4 16.5L16 20.5L28 16.5L16 2Z" fill={color} opacity="0.8"/>
        <path d="M4 18L16 22L28 18L16 30L4 18Z" fill={color}/>
      </svg>
    ),
    'ARB-SEPOLIA': (
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
        <circle cx="16" cy="16" r="13" stroke={color} strokeWidth="2"/>
        <path d="M10 22L16 10L22 22" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M12 18H20" stroke={color} strokeWidth="2" strokeLinecap="round"/>
      </svg>
    ),
    'BASE-SEPOLIA': (
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
        <circle cx="16" cy="16" r="13" fill={color} opacity="0.15" stroke={color} strokeWidth="2"/>
        <circle cx="16" cy="16" r="7" fill={color}/>
      </svg>
    ),
    'OP-SEPOLIA': (
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
        <circle cx="16" cy="16" r="13" fill={color} opacity="0.2"/>
        <path d="M10 16a6 6 0 1 1 12 0 6 6 0 0 1-12 0z" fill={color}/>
      </svg>
    ),
    'MATIC-AMOY': (
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
        <path d="M16 3L28 10V22L16 29L4 22V10L16 3Z" fill={color} opacity="0.2" stroke={color} strokeWidth="1.5"/>
        <path d="M10 16L16 12L22 16L16 20L10 16Z" fill={color}/>
      </svg>
    ),
    'AVAX-FUJI': (
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
        <path d="M16 3L29 26H3L16 3Z" fill={color} opacity="0.2" stroke={color} strokeWidth="2"/>
        <path d="M12 20L16 12L20 20" stroke={color} strokeWidth="2.5" strokeLinecap="round"/>
      </svg>
    ),
    'SOL-DEVNET': (
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
        <line x1="6" y1="10" x2="26" y2="10" stroke={color} strokeWidth="2.5" strokeLinecap="round"/>
        <line x1="6" y1="16" x2="22" y2="16" stroke={color} strokeWidth="2.5" strokeLinecap="round"/>
        <line x1="6" y1="22" x2="26" y2="22" stroke={color} strokeWidth="2.5" strokeLinecap="round"/>
      </svg>
    ),
    'UNI-SEPOLIA': (
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
        <circle cx="16" cy="13" r="6" fill={color} opacity="0.3" stroke={color} strokeWidth="2"/>
        <path d="M16 19V28M12 24H20" stroke={color} strokeWidth="2.5" strokeLinecap="round"/>
      </svg>
    ),
    'MONAD-TESTNET': (
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
        <rect x="6" y="6" width="20" height="20" rx="4" fill={color} opacity="0.2" stroke={color} strokeWidth="2"/>
        <rect x="12" y="12" width="8" height="8" rx="2" fill={color}/>
      </svg>
    ),
    'APTOS-TESTNET': (
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
        <circle cx="16" cy="16" r="12" stroke={color} strokeWidth="2"/>
        <path d="M10 16H22M16 10V22" stroke={color} strokeWidth="2.5" strokeLinecap="round"/>
      </svg>
    ),
  }

  return (
    <div style={{
      width: '44px', height: '44px', borderRadius: '12px',
      background: color + '18',
      border: `1.5px solid ${color}35`,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      flexShrink: 0,
    }}>
      {logos[chainId] ?? (
        <span style={{ fontSize: '18px', fontWeight: 800, color }}>{chainId.slice(0, 2)}</span>
      )}
    </div>
  )
}

const EXPLORER_MAP: Record<string, string> = {
  'ARC-TESTNET':   'https://explorer.testnet.arc.io/address/',
  'ETH-SEPOLIA':   'https://sepolia.etherscan.io/address/',
  'ARB-SEPOLIA':   'https://sepolia.arbiscan.io/address/',
  'BASE-SEPOLIA':  'https://sepolia.basescan.org/address/',
  'OP-SEPOLIA':    'https://sepolia-optimism.etherscan.io/address/',
  'MATIC-AMOY':    'https://amoy.polygonscan.com/address/',
  'AVAX-FUJI':     'https://testnet.snowtrace.io/address/',
  'SOL-DEVNET':    'https://explorer.solana.com/address/',
  'UNI-SEPOLIA':   'https://sepolia.uniscan.xyz/address/',
}

export default function PortfolioView() {
  const [data, setData] = useState<PortfolioData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [refreshing, setRefreshing] = useState(false)

  useEffect(() => { fetchPortfolio() }, [])

  async function fetchPortfolio(isRefresh = false) {
    if (isRefresh) setRefreshing(true)
    else setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/circle/portfolio')
      const json = await res.json()
      if (!res.ok) { setError(json.error || 'Failed to load'); return }
      setData(json)
    } catch { setError('Failed to load portfolio') }
    finally { setLoading(false); setRefreshing(false) }
  }

  if (loading) return (
    <div style={{ marginTop: '24px' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '24px' }}>
        {[0,1].map(i => (
          <div key={i} className="card" style={{ padding: '24px', display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Loader2 size={18} style={{ animation: 'spin 1s linear infinite', color: 'var(--muted)' }} />
            <span style={{ fontSize: '13px', color: 'var(--muted)' }}>Loading...</span>
          </div>
        ))}
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
    </div>
  )

  if (error || !data) return (
    <div className="card" style={{ padding: '48px 24px', textAlign: 'center', marginTop: '24px' }}>
      <div style={{ width: '56px', height: '56px', borderRadius: '16px', background: 'var(--mint)', color: '#1d5c3a', display: 'grid', placeItems: 'center', margin: '0 auto 16px' }}>
        <Wallet size={26} strokeWidth={1.5} />
      </div>
      <h3 style={{ fontSize: '16px', fontWeight: 800, color: 'var(--ink)', marginBottom: '8px' }}>No Circle Wallet Connected</h3>
      <p style={{ fontSize: '13px', color: 'var(--muted)', maxWidth: '320px', margin: '0 auto 20px' }}>
        Connect your Circle Wallet from the top bar to see portfolio balances.
      </p>
      {error && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 14px', background: '#ffe7e8', borderRadius: '10px', marginBottom: '16px', fontSize: '13px', color: 'var(--danger)', maxWidth: '400px', margin: '0 auto 16px' }}>
          <AlertCircle size={14} /> {error}
        </div>
      )}
      <button onClick={() => fetchPortfolio()} className="button secondary" style={{ fontSize: '13px', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
        <RefreshCw size={14} /> Try Again
      </button>
    </div>
  )

  return (
    <div style={{ marginTop: '24px' }}>

      {/* ── Summary Cards ── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '28px' }}>
        <div className="card" style={{ padding: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
            <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Total USDC</span>
            <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: '#dff0ff', color: '#1d71e8', display: 'grid', placeItems: 'center', fontSize: '14px', fontWeight: 800 }}>$</div>
          </div>
          <div style={{ fontSize: '30px', fontWeight: 800, letterSpacing: '-1.2px', color: 'var(--ink)' }}>${data.totalUsdc}</div>
          <div style={{ fontSize: '12px', color: 'var(--muted)', marginTop: '4px' }}>Across {data.walletCount} active wallet{data.walletCount !== 1 ? 's' : ''}</div>
        </div>
        <div className="card" style={{ padding: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
            <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Total EURC</span>
            <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: '#ede9fe', color: '#7c3aed', display: 'grid', placeItems: 'center', fontSize: '14px', fontWeight: 800 }}>€</div>
          </div>
          <div style={{ fontSize: '30px', fontWeight: 800, letterSpacing: '-1.2px', color: 'var(--ink)' }}>€{data.totalEurc}</div>
          <div style={{ fontSize: '12px', color: 'var(--muted)', marginTop: '4px' }}>On EURC-supported chains</div>
        </div>
      </div>

      {/* ── Chain Balances Header ── */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
        <h2 style={{ fontSize: '15px', fontWeight: 800, color: 'var(--ink)', margin: 0 }}>Chain Balances</h2>
        <button
          onClick={() => fetchPortfolio(true)}
          style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted)', display: 'flex', alignItems: 'center', gap: '5px', fontSize: '12px', fontWeight: 700 }}
        >
          <RefreshCw size={13} style={{ animation: refreshing ? 'spin 1s linear infinite' : 'none' }} />
          {refreshing ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      {/* ── Chain List ── */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {data.portfolio.map((item) => {
          const usdcAmt = parseFloat(item.usdcBalance || '0')
          const eurcAmt = parseFloat(item.eurcBalance || '0')
          const explorer = EXPLORER_MAP[item.chain.id]

          return (
            <div key={item.chain.id} className="card" style={{ padding: '14px 20px', display: 'flex', alignItems: 'center', gap: '14px' }}>

              {/* Logo */}
              <ChainLogo chainId={item.chain.id} color={item.chain.color} />

              {/* Chain info */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '7px', marginBottom: '3px', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '14px', fontWeight: 800, color: 'var(--ink)' }}>{item.chain.name}</span>
                  <span className="dev-badge dev-badge-gray" style={{ fontSize: '10px' }}>Testnet</span>
                  {item.chain.eurc && (
                    <span style={{ fontSize: '10px', fontWeight: 700, color: '#7c3aed', background: '#ede9fe', padding: '1px 6px', borderRadius: '20px', border: '1px solid #e9d5ff' }}>
                      EURC
                    </span>
                  )}
                  {!item.hasWallet && (
                    <span style={{ fontSize: '10px', fontWeight: 700, color: 'var(--muted)', background: 'var(--canvas)', padding: '1px 6px', borderRadius: '20px', border: '1px solid var(--line)' }}>
                      No wallet
                    </span>
                  )}
                </div>

                {item.address ? (
                  <div style={{ fontFamily: 'DM Mono, monospace', fontSize: '11px', color: 'var(--muted)', display: 'flex', alignItems: 'center', gap: '5px' }}>
                    {item.address.slice(0, 8)}...{item.address.slice(-6)}
                    {explorer && (
                      <a href={`${explorer}${item.address}`} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--muted)', display: 'flex' }}>
                        <ExternalLink size={10} />
                      </a>
                    )}
                  </div>
                ) : (
                  <div style={{ fontSize: '11px', color: 'var(--muted)' }}>
                    Wallet not created yet
                  </div>
                )}
              </div>

              {/* Balances */}
              <div style={{ textAlign: 'right', flexShrink: 0 }}>
                <div style={{ fontSize: '15px', fontWeight: 800, color: item.hasWallet ? 'var(--ink)' : 'var(--muted)', marginBottom: '3px' }}>
                  ${usdcAmt.toFixed(2)}{' '}
                  <span style={{ fontSize: '11px', color: 'var(--muted)', fontWeight: 600 }}>USDC</span>
                </div>
                {item.chain.eurc && (
                  <div style={{ fontSize: '13px', fontWeight: 600, color: eurcAmt > 0 ? '#7c3aed' : 'var(--muted)' }}>
                    €{eurcAmt.toFixed(2)}{' '}
                    <span style={{ fontSize: '11px', color: 'var(--muted)', fontWeight: 600 }}>EURC</span>
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* Info */}
      <div className="dev-info-box" style={{ marginTop: '20px' }}>
        <AlertCircle size={14} style={{ flexShrink: 0, color: '#2563eb' }} />
        <p style={{ fontSize: '12px', color: 'var(--ink)', margin: 0, lineHeight: 1.6 }}>
          Chains marked <strong>"No wallet"</strong> don't have a Circle Wallet yet. Active wallets show real balances.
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
