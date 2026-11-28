'use client'
import { useState, useEffect } from 'react'
import { Loader2, RefreshCw, Wallet, AlertCircle, ExternalLink } from 'lucide-react'
import ChainDetailModal from './chain-detail-modal'

interface ChainInfo {
  id: string; name: string; shortName: string; color: string; eurc: boolean
}
interface PortfolioItem {
  chain: ChainInfo; walletId: string | null; address: string | null
  usdcBalance: string; eurcBalance: string | null; nativeBalance: string; hasWallet: boolean
}
interface PortfolioData {
  portfolio: PortfolioItem[]; totalUsdc: string; totalEurc: string; walletCount: number
}

function ChainLogo({ chainId }: { chainId: string }) {
  const imageMap: Record<string, string> = {
    'ARC-TESTNET':   '/chains/arc.webp',
    'ETH-SEPOLIA':   '/chains/ethereum.png',
    'ARB-SEPOLIA':   '/chains/arbitrum.png',
    'BASE-SEPOLIA':  '/chains/base.jpeg',
    'OP-SEPOLIA':    '/chains/optimism.png',
    'MATIC-AMOY':    '/chains/polygon.png',
    'AVAX-FUJI':     '/chains/avalanche.png',
    'APTOS-TESTNET': '/chains/aptos.png',
    'MONAD-TESTNET': '/chains/monad.png',
  }
  const imgSrc = imageMap[chainId]
  return (
    <div style={{
      width: '44px', height: '44px', borderRadius: '50%',
      overflow: 'hidden', flexShrink: 0,
      background: '#f1f5f9',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      boxShadow: '0 2px 8px rgba(0,0,0,0.10)',
    }}>
      {imgSrc ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={imgSrc} alt={chainId} style={{ width: '44px', height: '44px', objectFit: 'cover', borderRadius: '50%' }} />
      ) : (
        <span style={{ fontSize: '13px', fontWeight: 800, color: '#64748b' }}>{chainId.slice(0, 3)}</span>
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
  const [creatingWallets, setCreatingWallets] = useState(false)
  const [selectedItem, setSelectedItem] = useState<PortfolioItem | null>(null)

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

  async function createAllWallets() {
    setCreatingWallets(true)
    setError('')
    try {
      const res = await fetch('/api/circle/create-all-wallets', { method: 'POST' })
      const json = await res.json()
      if (!res.ok) { setError(json.error || 'Failed to create wallets'); setCreatingWallets(false); return }

      if (!json.challengeId) {
        await fetchPortfolio()
        setCreatingWallets(false)
        return
      }

      const { loadCircleSDK } = await import('@/lib/circle/sdk')
      const W3SSdk = await loadCircleSDK()
      const sdk = new W3SSdk({ appSettings: { appId: process.env.NEXT_PUBLIC_CIRCLE_APP_ID! } })
      await sdk.getDeviceId()
      sdk.setAuthentication({ userToken: json.userToken, encryptionKey: json.encryptionKey })
      await new Promise<void>((resolve, reject) => {
        sdk.execute(json.challengeId, (err: any) => { if (err) reject(err); else resolve() })
      })
      await fetchPortfolio()
      setCreatingWallets(false)
    } catch (err: any) {
      setError(err.message || 'Failed to create wallets')
      setCreatingWallets(false)
    }
  }

  if (disconnected) return <DisconnectedState />

  if (loading) return (
    <div style={{ marginTop: '24px' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '24px' }}>
        {[0, 1].map(i => (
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
    <>
      <div style={{ marginTop: '24px' }}>
        {/* Summary Cards */}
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

        {/* Chain Balances header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
          <h2 style={{ fontSize: '15px', fontWeight: 800, color: 'var(--ink)', margin: 0 }}>Chain Balances</h2>
          <div style={{ display: 'flex', gap: '8px' }}>
            {data.walletCount < data.portfolio.length && (
              <button onClick={createAllWallets} disabled={creatingWallets}
                className="button lime"
                style={{ fontSize: '12px', padding: '7px 12px', display: 'flex', alignItems: 'center', gap: '5px' }}>
                {creatingWallets
                  ? <><Loader2 size={13} style={{ animation: 'spin 1s linear infinite' }} /> Creating...</>
                  : <>⚡ Create All Wallets</>}
              </button>
            )}
            <button onClick={() => fetchPortfolio(true)}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted)', display: 'flex', alignItems: 'center', gap: '5px', fontSize: '12px', fontWeight: 700 }}>
              <RefreshCw size={13} style={{ animation: refreshing ? 'spin 1s linear infinite' : 'none' }} />
              {refreshing ? 'Refreshing...' : 'Refresh'}
            </button>
          </div>
        </div>

        {/* Chain list */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {data.portfolio.map((item) => {
            const usdcAmt = parseFloat(item.usdcBalance || '0')
            const eurcAmt = parseFloat(item.eurcBalance || '0')
            const explorer = EXPLORER_MAP[item.chain.id]
            return (
              <div key={item.chain.id} className="card"
                onClick={() => setSelectedItem(item)}
                style={{ padding: '14px 20px', display: 'flex', alignItems: 'center', gap: '14px', cursor: 'pointer', transition: 'box-shadow 0.15s, transform 0.15s' }}
                onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.boxShadow = '0 4px 20px rgba(0,0,0,0.10)'; (e.currentTarget as HTMLDivElement).style.transform = 'translateY(-1px)' }}
                onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.boxShadow = ''; (e.currentTarget as HTMLDivElement).style.transform = '' }}
              >
                <ChainLogo chainId={item.chain.id} />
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
                  <div style={{ fontSize: '15px', fontWeight: 800, color: 'var(--ink)', marginBottom: '3px' }}>
                    ${usdcAmt.toFixed(2)} <span style={{ fontSize: '11px', color: 'var(--muted)', fontWeight: 600 }}>USDC</span>
                  </div>
                  {item.chain.eurc && (
                    <div style={{ fontSize: '13px', fontWeight: 600, color: eurcAmt > 0 ? '#7c3aed' : 'var(--muted)' }}>
                      €{eurcAmt.toFixed(2)} <span style={{ fontSize: '11px', color: 'var(--muted)', fontWeight: 600 }}>EURC</span>
                    </div>
                  )}
                  {item.chain.id !== 'ARC-TESTNET' && parseFloat(item.nativeBalance || '0') > 0 && (
                    <div style={{ fontSize: '12px', fontWeight: 600, color: '#d97706', marginTop: '2px' }}>
                      {parseFloat(item.nativeBalance).toFixed(4)} <span style={{ fontSize: '10px', color: 'var(--muted)', fontWeight: 600 }}>{item.chain.shortName}</span>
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
            Chains marked <strong>"No wallet"</strong> don't have a Circle Wallet yet. Click <strong>"Create All Wallets"</strong> to add them.
            Get free test USDC from{' '}
            <a href="https://faucet.circle.com" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent)', fontWeight: 700 }}>faucet.circle.com →</a>
          </p>
        </div>

        <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
      </div>

      {selectedItem && (
        <ChainDetailModal item={selectedItem} onClose={() => setSelectedItem(null)} />
      )}
    </>
  )
}
