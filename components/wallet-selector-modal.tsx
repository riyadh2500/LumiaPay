'use client'

import { useState, useEffect } from 'react'
import { X, Loader2, AlertCircle, Download, Shield } from 'lucide-react'
import { detectWallets, connectToProvider, DetectedWallet } from '@/lib/metamask/wallet-detection'
import { useWallet } from '@/lib/wallet-context'

interface Props {
  isOpen: boolean
  onClose: () => void
  onCircleSelect?: () => void
}

export default function WalletSelectorModal({ isOpen, onClose, onCircleSelect }: Props) {
  const { connect } = useWallet()
  const [wallets, setWallets] = useState<DetectedWallet[]>([])
  const [connecting, setConnecting] = useState<string | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (isOpen) {
      setWallets(detectWallets())
      setError('')
    }
  }, [isOpen])

  async function handleConnect(wallet: DetectedWallet) {
    setConnecting(wallet.name)
    setError('')
    try {
      const { address, chainId } = await connectToProvider(wallet.provider)
      connect(wallet.provider, address, chainId, wallet.name, wallet.icon)
      onClose()
    } catch (err: any) {
      setError(err.message || 'Failed to connect')
    } finally {
      setConnecting(null)
    }
  }

  function handleCircleClick() {
    if (onCircleSelect) {
      onCircleSelect()
      onClose()
    }
  }

  if (!isOpen) return null

  return (
    <>
      {/* Backdrop */}
      <div onClick={onClose} style={{
        position: 'fixed', inset: 0,
        background: 'rgba(0,0,0,0.5)',
        backdropFilter: 'blur(4px)',
        zIndex: 9998,
      }} />

      {/* Modal */}
      <div style={{
        position: 'fixed', top: '50%', left: '50%',
        transform: 'translate(-50%, -50%)',
        width: '90%', maxWidth: '400px',
        background: 'var(--surface)',
        border: '1px solid var(--line)',
        borderRadius: '20px',
        boxShadow: '0 24px 80px rgba(0,0,0,0.4)',
        zIndex: 9999, overflow: 'hidden',
      }}>
        {/* Header */}
        <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--line)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <h2 style={{ fontSize: '18px', fontWeight: 800, color: 'var(--ink)', margin: 0 }}>Connect Wallet</h2>
            <p style={{ fontSize: '12px', color: 'var(--muted)', margin: '2px 0 0' }}>Choose a wallet to connect</p>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted)', padding: '4px', borderRadius: '8px', display: 'flex' }}>
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <div style={{ padding: '20px 24px' }}>
          {/* Circle Wallet Option - Always show */}
          <div style={{ marginBottom: '16px' }}>
            <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '10px' }}>
              Recommended
            </div>
            <button onClick={handleCircleClick}
              disabled={connecting !== null}
              style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '14px 16px', borderRadius: '14px',
                border: '2px solid #a3e635',
                background: 'linear-gradient(135deg, #f0fdf4, #dcfce7)',
                cursor: connecting ? 'not-allowed' : 'pointer',
                opacity: connecting ? 0.5 : 1,
                transition: 'all 0.15s',
                width: '100%',
              }}
              onMouseEnter={e => { if (!connecting) { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 16px rgba(163, 230, 53, 0.2)' } }}
              onMouseLeave={e => { if (!connecting) { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none' } }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: '#fff', border: '1px solid var(--line)', display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                  <Shield size={26} color="#16a34a" />
                </div>
                <div style={{ textAlign: 'left' }}>
                  <span style={{ fontSize: '15px', fontWeight: 700, color: 'var(--ink)', display: 'block' }}>Circle Wallet</span>
                  <span style={{ fontSize: '12px', color: 'var(--muted)' }}>Multi-chain · PIN secure · Arc native</span>
                </div>
              </div>
              <span style={{ fontSize: '11px', fontWeight: 800, color: '#16a34a', background: '#dcfce7', padding: '4px 8px', borderRadius: '6px', flexShrink: 0 }}>
                BEST
              </span>
            </button>
          </div>

          {wallets.length === 0 ? (
            /* No wallet installed */
            <div>
              <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '10px' }}>
                Browser Wallets
              </div>
              <div style={{ textAlign: 'center', padding: '24px 0' }}>
                <div style={{ width: '60px', height: '60px', borderRadius: '16px', background: '#fef3c7', color: '#d97706', display: 'grid', placeItems: 'center', margin: '0 auto 16px' }}>
                  <Download size={28} />
                </div>
                <h3 style={{ fontSize: '16px', fontWeight: 800, color: 'var(--ink)', marginBottom: '8px' }}>No Browser Wallet Found</h3>
                <p style={{ fontSize: '13px', color: 'var(--muted)', lineHeight: 1.6, marginBottom: '20px' }}>
                  Install a browser wallet extension to connect
                </p>
                <div style={{ display: 'grid', gap: '8px' }}>
                  {[
                    { name: 'MetaMask', url: 'https://metamask.io/download/', icon: '/wallets/metamask.webp' },
                    { name: 'OKX Wallet', url: 'https://www.okx.com/web3', icon: '/wallets/okx.png' },
                    { name: 'Coinbase Wallet', url: 'https://www.coinbase.com/wallet/downloads', icon: '/wallets/coinbase.png' },
                  ].map(w => (
                    <a key={w.name} href={w.url} target="_blank" rel="noopener noreferrer"
                      style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 14px', borderRadius: '12px', border: '1.5px solid var(--line)', background: 'var(--canvas)', textDecoration: 'none', color: 'var(--ink)', fontSize: '14px', fontWeight: 700, transition: 'border-color 0.15s' }}
                      onMouseEnter={e => (e.currentTarget.style.borderColor = '#a3e635')}
                      onMouseLeave={e => (e.currentTarget.style.borderColor = 'var(--line)')}>
                      <img src={w.icon} alt={w.name} style={{ width: '32px', height: '32px', borderRadius: '8px', objectFit: 'contain', background: '#fff', padding: '3px' }} />
                      Install {w.name}
                    </a>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            /* Wallet list */
            <div>
              <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '10px' }}>
                Browser Wallets
              </div>
              <div style={{ display: 'grid', gap: '10px' }}>
                {wallets.map(wallet => (
                  <button key={wallet.name} onClick={() => handleConnect(wallet)}
                    disabled={connecting !== null}
                    style={{
                      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                      padding: '14px 16px', borderRadius: '14px',
                      border: '2px solid var(--line)',
                      background: connecting === wallet.name ? 'var(--canvas)' : 'var(--surface)',
                      cursor: connecting ? 'not-allowed' : 'pointer',
                      opacity: connecting && connecting !== wallet.name ? 0.5 : 1,
                      transition: 'all 0.15s',
                    }}
                    onMouseEnter={e => { if (!connecting) { e.currentTarget.style.borderColor = '#a3e635'; e.currentTarget.style.background = 'var(--canvas)' } }}
                    onMouseLeave={e => { if (!connecting) { e.currentTarget.style.borderColor = 'var(--line)'; e.currentTarget.style.background = 'var(--surface)' } }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                      <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: '#fff', border: '1px solid var(--line)', display: 'grid', placeItems: 'center', overflow: 'hidden', flexShrink: 0 }}>
                        <img src={wallet.icon} alt={wallet.name}
                          style={{ width: '44px', height: '44px', objectFit: 'contain' }}
                          onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
                        />
                      </div>
                      <span style={{ fontSize: '15px', fontWeight: 700, color: 'var(--ink)' }}>{wallet.name}</span>
                    </div>
                    {connecting === wallet.name && (
                      <Loader2 size={18} style={{ animation: 'spin 1s linear infinite', color: 'var(--accent)', flexShrink: 0 }} />
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          {error && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px', background: '#fee2e2', borderRadius: '10px', marginTop: '14px', fontSize: '13px', color: '#dc2626' }}>
              <AlertCircle size={15} /> {error}
            </div>
          )}
        </div>
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
    </>
  )
}
