'use client'

import { useState, useEffect } from 'react'
import { Loader2, RefreshCw, Wallet, AlertCircle, ExternalLink } from 'lucide-react'

interface ChainInfo {
  id: string; name: string; shortName: string; color: string; eurc: boolean
}
interface PortfolioItem {
  chain: ChainInfo; walletId: string | null; address: string | null
  usdcBalance: string; eurcBalance: string | null; hasWallet: boolean
}
interface PortfolioData {
  portfolio: PortfolioItem[]; totalUsdc: string; totalEurc: string; walletCount: number
}

// Chain logos as inline SVGs
function ChainLogo({ chainId, color }: { chainId: string; color: string }) {
  const bg = color + '18'
  const border = color + '35'
  const wrap = { width: '44px', height: '44px', borderRadius: '12px', background: bg, border: `1.5px solid ${border}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 as const }

  const logos: Record<string, React.ReactNode> = {
    'ARC-TESTNET': (
      <svg width={22} height={22} viewBox="0 0 32 32" fill="none">
        <polygon points="16,3 29,27 3,27" stroke={color} strokeWidth="2.5" fill="none"/>
        <polygon points="16,11 24,25 8,25" fill={color} opacity="0.7"/>
      </svg>
    ),
    'ETH-SEPOLIA': (
      <svg width={22} height={22} viewBox="0 0 32 32" fill="none">
        <path d="M16 3L5 17L16 21L27 17Z" fill={color} opacity="0.6"/>
        <path d="M16 23L5 19L16 29L27 19Z" fill={color}/>
        <path d="M16 3L27 17L16 21L5 17Z" fill={color} opacity="0.9"/>
      </svg>
    ),
    'ARB-SEPOLIA': (
      <svg width={22} height={22} viewBox="0 0 32 32" fill="none">
        <circle cx="16" cy="16" r="12" stroke={color} strokeWidth="2"/>
        <path d="M11 23L16 10L21 23" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M12.5 19H19.5" stroke={color} strokeWidth="2" strokeLinecap="round"/>
      </svg>
    ),
    'BASE-SEPOLIA': (
      <svg width={22} height={22} viewBox="0 0 32 32" fill="none">
        <circle cx="16" cy="16" r="12" fill={color} opacity="0.15" stroke={color} strokeWidth="2"/>
        <circle cx="16" cy="16" r="6" fill={color}/>
      </svg>
    ),
    'OP-SEPOLIA': (
      <svg width={22} height={22} viewBox="0 0 32 32" fill="none">
        <circle cx="16" cy="16" r="12" fill={color} opacity="0.15" stroke={color} strokeWidth="2"/>
        <ellipse cx="13" cy="16" rx="4" ry="6" fill={color}/>
        <ellipse cx="20" cy="16" rx="4" ry="6" fill={color} opacity="0.6"/>
      </svg>
    ),
    'MATIC-AMOY': (
      <svg width={22} height={22} viewBox="0 0 32 32" fill="none">
        <path d="M16 3L28 10V22L16 29L4 22V10Z" stroke={color} strokeWidth="2" fill={color} opacity="0.1"/>
        <path d="M11 16L16 12L21 16L16 20Z" fill={color}/>
      </svg>
    ),
    'AVAX-FUJI': (
      <svg width={22} height={22} viewBox="0 0 32 32" fill="none">
        <path d="M16 3L29 27H3Z" stroke={color} strokeWidth="2" fill={color} opacity="0.1"/>
        <path d="M12 22L16 13L20 22" stroke={color} strokeWidth="2.5" strokeLinecap="round"/>
        <line x1="13.5" y1="19" x2="18.5" y2="19" stroke={color} strokeWidth="2" strokeLinecap="round"/>
      </svg>
    ),
    'SOL-DEVNET': (
      <svg width={22} height={22} viewBox="0 0 32 32" fill="none">
        <path d="M7 10H25L22 13H10Z" fill={color}/>
        <path d="M7 16H22L25 19H10Z" fill={color} opacity="0.7"/>
        <path d="M10 22H25L22 25H7Z" fill={color} opacity="0.5"/>
      </svg>
    ),
    'UNI-SEPOLIA': (
      <svg width={22} height={22} viewBox="0 0 32 32" fill="none">
        <circle cx="16" cy="13" r="5" stroke={color} strokeWidth="2.5"/>
        <line x1="16" y1="18" x2="16" y2="27" stroke={color} strokeWidth="2.5" strokeLinecap="round"/>
        <line x1="11" y1="24" x2="21" y2="24" stroke={color} strokeWidth="2" strokeLinecap="round"/>
      </svg>
    ),
    'MONAD-TESTNET': (
      <svg width={22} height={22} viewBox="0 0 32 32" fill="none">
        <rect x="7" y="7" width="18" height="18" rx="4" stroke={color} strokeWidth="2" fill={color} opacity="0.1"/>
        <rect x="12" y="12" width="8" height="8" rx="2" fill={color}/>
      </svg>
    ),
    'APTOS-TESTNET': (
      <svg width={22} height={22} viewBox="0 0 32 32" fill="none">
        <circle cx="16" cy="16" r="12" stroke={color} strokeWidth="2"/>
        <circle cx="16" cy="16" r="5" fill={color}/>
        <line x1="16" y1="4" x2="16" y2="11" stroke={color} strokeWidth="2.5" strokeLinecap="round"/>
        <line x1="16" y1="21" x2="16" y2="28" stroke={color} strokeWidth="2.5" strokeLinecap="round"/>
        <line x1="4" y1="16" x2="11" y2="16" stroke={color} strokeWidth="2.5" strokeLinecap="round"/>
        <line x1="21" y1="16" x2="28" y2="16" stroke={color} strokeWidth="2.5" strokeLinecap="round"/>
      </svg>
    ),
  }

  return (
    <div style={wrap}>
      {logos[chainId] ?? <span style={{ fontSize: '13px', fontWeight: 800, color }}>{chainId.slice(0, 3)}</span>}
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

function DisconnectedState() {
  return (
    <div className="card" style={{ padding: '56px 24px', textAlign: 'center', marginTop: '24px' }}>
      <div style={{ width: '60px', height: '60px', borderRadius: '18px', background: 'var(--canvas)', border: '2px solid var(--line)', color: 'var(--muted)', display: 'grid', placeItems: 'center', margin: '0 auto 18px' }}>
        <Wallet size={28} strokeWidth={1.5} />
      </div>
      <h3 style={{ fontSize: '17px', fontWeight: 800, color: 'var(--ink)', marginBottom: '10px' }}>
        Wallet Disconnected
      </h3>
      <p style={{ fontSize: '13px', color: 'var(--muted)', maxWidth: '300px', margin: '0 auto 0' }}>
        Connect your Circle Wallet from the <strong style={{ color: 'var(--ink)' }}>top bar</strong> to view your portfolio balances.
      </p>
    </div>
  )
}

export default function PortfolioView() {
  const [data, setData] = useState<PortfolioData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [refreshing, setRefreshing] = useState(false)
  const [disconnected, setDisconnected] = useState(false)

  useEffect(() => {
    const isDisconnected = localStorage.getItem('circle_wallet_disconnected') === 'true'
    if (isDisconnected) {
      setDisconnected(true)
      setLoading(false)
      return
    }
    fetchPortfolio()

    function onConnect() { setDisconnected(false); fetchPortfolio() }
    function onDisconnect() { setDisconnected(true); setData(null) }
    window.addEventListener('circle_wallet_connected', onConnect)
    window.addEventListener('circle_wallet_disconnected', onDisconnect)
    return () => {
      window.removeEventListener('circle_wallet_connected', onConnect)
      window.removeEventListener('circle_wallet_disconnected', onDisconnect)
    }
  }, [])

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

  // ── Disconnected ──
  if (disconnected) return <DisconnectedState />

  // ── Loading ──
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

  // ── Error / No wallet ──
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

      {/* ── Chain Balances ── */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
        <h2 style={{ fontSize: '15px', fontWeight: 800, color: 'var(--ink)', margin: 0 }}>Chain Balances</h2>
        <button onClick={() => fetchPortfolio(true)}
          style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted)', display: 'flex', alignItems: 'center', gap: '5px', fontSize: '12px', fontWeight: 700 }}>
          <RefreshCw size={13} style={{ animation: refreshing ? 'spin 1s linear infinite' : 'none' }} />
          {refreshing ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {data.portfolio.map((item) => {
          const usdcAmt = parseFloat(item.usdcBalance || '0')
          const eurcAmt = parseFloat(item.eurcBalance || '0')
          const explorer = EXPLORER_MAP[item.chain.id]

          return (
            <div key={item.chain.id} className="card" style={{ padding: '14px 20px', display: 'flex', alignItems: 'center', gap: '14px' }}>
              <ChainLogo chainId={item.chain.id} color={item.chain.color} />

              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '7px', marginBottom: '3px', flexWrap: 'wrap' as const }}>
                  <span style={{ fontSize: '14px', fontWeight: 800, color: 'var(--ink)' }}>{item.chain.name}</span>
                  <span className="dev-badge dev-badge-gray" style={{ fontSize: '10px' }}>Testnet</span>
                  {item.chain.eurc && (
                    <span style={{ fontSize: '10px', fontWeight: 700, color: '#7c3aed', background: '#ede9fe', padding: '1px 6px', borderRadius: '20px', border: '1px solid #e9d5ff' }}>EURC</span>
                  )}
                  {!item.hasWallet && (
                    <span style={{ fontSize: '10px', fontWeight: 700, color: 'var(--muted)', background: 'var(--canvas)', padding: '1px 6px', borderRadius: '20px', border: '1px solid var(--line)' }}>No wallet</span>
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
                  <div style={{ fontSize: '11px', color: 'var(--muted)' }}>Wallet not created yet</div>
                )}
              </div>

              <div style={{ textAlign: 'right', flexShrink: 0 }}>
                <div style={{ fontSize: '15px', fontWeight: 800, color: item.hasWallet ? 'var(--ink)' : 'var(--muted)', marginBottom: '3px' }}>
                  ${usdcAmt.toFixed(2)} <span style={{ fontSize: '11px', color: 'var(--muted)', fontWeight: 600 }}>USDC</span>
                </div>
                {item.chain.eurc && (
                  <div style={{ fontSize: '13px', fontWeight: 600, color: eurcAmt > 0 ? '#7c3aed' : 'var(--muted)' }}>
                    €{eurcAmt.toFixed(2)} <span style={{ fontSize: '11px', color: 'var(--muted)', fontWeight: 600 }}>EURC</span>
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>

      <div className="dev-info-box" style={{ marginTop: '20px' }}>
        <AlertCircle size={14} style={{ flexShrink: 0, color: '#2563eb' }} />
        <p style={{ fontSize: '12px', color: 'var(--ink)', margin: 0, lineHeight: 1.6 }}>
          Chains marked <strong>"No wallet"</strong> don't have a Circle Wallet yet.
          Get free test USDC from{' '}
          <a href="https://faucet.circle.com" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent)', fontWeight: 700 }}>faucet.circle.com →</a>
        </p>
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
    </div>
  )
}
