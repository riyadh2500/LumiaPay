'use client'

import { useState } from 'react'
import { X, ArrowUpRight, ExternalLink, Copy, Check, Loader2, AlertCircle, CheckCircle } from 'lucide-react'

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

interface ChainDetailModalProps {
  item: PortfolioItem
  onClose: () => void
}

const CHAIN_BLOCKCHAIN_MAP: Record<string, string> = {
  'ARC-TESTNET':  'ARC-TESTNET',
  'ETH-SEPOLIA':  'ETH-SEPOLIA',
  'ARB-SEPOLIA':  'ARB-SEPOLIA',
  'BASE-SEPOLIA': 'BASE-SEPOLIA',
  'OP-SEPOLIA':   'OP-SEPOLIA',
  'MATIC-AMOY':   'MATIC-AMOY',
  'AVAX-FUJI':    'AVAX-FUJI',
  'MONAD-TESTNET':'MONAD-TESTNET',
  'APTOS-TESTNET':'APTOS-TESTNET',
}

// USDC contract addresses per chain
const USDC_CONTRACTS: Record<string, string> = {
  'ARC-TESTNET':  '0x3600000000000000000000000000000000000000',
  'ETH-SEPOLIA':  '0x1c7D4B196Cb0C7B01d743Fbc6116a902379C7238',
  'ARB-SEPOLIA':  '0x75faf114eafb1BDbe2F0316DF893fd58CE46AA4d',
  'BASE-SEPOLIA': '0x036CbD53842c5426634e7929541eC2318f3dCF7e',
  'OP-SEPOLIA':   '0x5fd84259d66Cd46123540766Be93DFE6D43130D7',
  'MATIC-AMOY':   '0x41E94Eb019C0762f9Bfcf9Fb1E58725BfB0e7582',
  'AVAX-FUJI':    '0x5425890298aed601595a70AB815c96711a31Bc65',
  'MONAD-TESTNET':'0xf817257fed379853cDe0fa4F97AB987181B1E5Ea',
  'APTOS-TESTNET':'0xf22bede237a07cfa3450acc7be69f9b7a6b08d44e39c3c94c58ee9b5f0b2f825',
}

const EURC_CONTRACTS: Record<string, string> = {
  'ARC-TESTNET':  '0x89B50855Aa3bE2F677cD6303Cec089B5F319D72a',
  'ETH-SEPOLIA':  '0x08210F9170F89Ab7658F0B5E3fF39b0E03C2Bfa',
  'BASE-SEPOLIA': '0x808456652fdb597867f38412077A9182bf77359',
  'AVAX-FUJI':    '0xC4BF6de54C0a1f42c37d14E48BA20E00490D3B23',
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

export default function ChainDetailModal({ item, onClose }: ChainDetailModalProps) {
  const [sendToken, setSendToken] = useState<'USDC' | 'EURC'>('USDC')
  const [toAddress, setToAddress] = useState('')
  const [sendAmount, setSendAmount] = useState('')
  const [sending, setSending] = useState(false)
  const [sendError, setSendError] = useState('')
  const [sendSuccess, setSendSuccess] = useState(false)
  const [copied, setCopied] = useState(false)

  const usdcAmt = parseFloat(item.usdcBalance || '0')
  const eurcAmt = parseFloat(item.eurcBalance || '0')
  const explorer = EXPLORER_MAP[item.chain.id]
  const blockchain = CHAIN_BLOCKCHAIN_MAP[item.chain.id]

  function copyAddress() {
    if (!item.address) return
    navigator.clipboard.writeText(item.address)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  async function handleSend(e: React.FormEvent) {
    e.preventDefault()
    if (!item.walletId || !item.address) return
    setSendError('')
    setSending(true)

    const tokenAddress = sendToken === 'USDC'
      ? USDC_CONTRACTS[item.chain.id]
      : EURC_CONTRACTS[item.chain.id]

    try {
      const res = await fetch('/api/circle/withdraw', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          walletId: item.walletId,
          destinationAddress: toAddress.trim(),
          amount: sendAmount,
          tokenAddress,
          blockchain,
        }),
      })
      const data = await res.json()
      if (!res.ok) { setSendError(data.error || 'Send failed'); setSending(false); return }

      // Execute Circle SDK challenge
      const { loadCircleSDK } = await import('@/lib/circle/sdk')
      const W3SSdk = await loadCircleSDK()
      const sdk = new W3SSdk({ appSettings: { appId: process.env.NEXT_PUBLIC_CIRCLE_APP_ID! } })
      await sdk.getDeviceId()
      sdk.setAuthentication({ userToken: data.userToken, encryptionKey: data.encryptionKey })

      await new Promise<void>((resolve, reject) => {
        sdk.execute(data.challengeId, (err: any) => {
          if (err) reject(err)
          else resolve()
        })
      })

      setSendSuccess(true)
      setToAddress('')
      setSendAmount('')
      setTimeout(() => { setSendSuccess(false) }, 3000)
    } catch (err: any) {
      setSendError(err?.message || 'Send failed')
    } finally {
      setSending(false)
    }
  }

  return (
    <div
      style={{
        position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        zIndex: 1000, padding: '20px',
      }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
    >
      <div className="card" style={{ width: '100%', maxWidth: '460px', padding: '0', overflow: 'hidden', position: 'relative' }}>

        {/* Header */}
        <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--line)', background: 'var(--canvas)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: item.chain.color + '22', display: 'grid', placeItems: 'center', fontSize: '18px', fontWeight: 800, color: item.chain.color }}>
              {item.chain.shortName.slice(0, 1)}
            </div>
            <div>
              <div style={{ fontSize: '15px', fontWeight: 800, color: 'var(--ink)' }}>{item.chain.name}</div>
              <div style={{ fontSize: '11px', color: 'var(--muted)' }}>Testnet · Circle Wallet</div>
            </div>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted)', padding: '4px' }}>
            <X size={18} />
          </button>
        </div>

        <div style={{ padding: '20px 24px', maxHeight: '70vh', overflowY: 'auto' }}>

          {/* Balances */}
          <div style={{ display: 'grid', gridTemplateColumns: item.chain.eurc ? '1fr 1fr' : '1fr', gap: '10px', marginBottom: '20px' }}>
            <div style={{ padding: '16px', background: '#dff0ff', borderRadius: '12px', textAlign: 'center' }}>
              <div style={{ fontSize: '11px', fontWeight: 700, color: '#1d71e8', textTransform: 'uppercase', marginBottom: '6px' }}>USDC</div>
              <div style={{ fontSize: '24px', fontWeight: 800, color: '#1d3a5c', letterSpacing: '-0.5px' }}>${usdcAmt.toFixed(2)}</div>
            </div>
            {item.chain.eurc && (
              <div style={{ padding: '16px', background: '#ede9fe', borderRadius: '12px', textAlign: 'center' }}>
                <div style={{ fontSize: '11px', fontWeight: 700, color: '#7c3aed', textTransform: 'uppercase', marginBottom: '6px' }}>EURC</div>
                <div style={{ fontSize: '24px', fontWeight: 800, color: '#4c1d95', letterSpacing: '-0.5px' }}>€{eurcAmt.toFixed(2)}</div>
              </div>
            )}
          </div>

          {/* Wallet Address */}
          {item.address && (
            <div style={{ padding: '12px 14px', background: 'var(--canvas)', borderRadius: '10px', border: '1px solid var(--line)', marginBottom: '20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
              <div>
                <div style={{ fontSize: '10px', fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', marginBottom: '3px' }}>Wallet Address</div>
                <div style={{ fontFamily: 'DM Mono, monospace', fontSize: '12px', color: 'var(--ink)', fontWeight: 600 }}>
                  {item.address.slice(0, 10)}...{item.address.slice(-8)}
                </div>
              </div>
              <div style={{ display: 'flex', gap: '6px' }}>
                <button onClick={copyAddress} style={{ background: 'var(--surface)', border: '1px solid var(--line)', borderRadius: '7px', padding: '5px 8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', color: 'var(--muted)', fontWeight: 700 }}>
                  {copied ? <><Check size={11} /> Copied</> : <><Copy size={11} /> Copy</>}
                </button>
                {explorer && (
                  <a href={`${explorer}${item.address}`} target="_blank" rel="noopener noreferrer"
                    style={{ background: 'var(--surface)', border: '1px solid var(--line)', borderRadius: '7px', padding: '5px 8px', display: 'flex', alignItems: 'center', fontSize: '11px', color: 'var(--muted)' }}>
                    <ExternalLink size={11} />
                  </a>
                )}
              </div>
            </div>
          )}

          {/* Send Form */}
          {item.hasWallet ? (
            <div>
              <div style={{ fontSize: '13px', fontWeight: 800, color: 'var(--ink)', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <ArrowUpRight size={14} /> Send
              </div>

              {sendSuccess ? (
                <div style={{ padding: '16px', background: '#dff8e9', borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
                  <CheckCircle size={18} color="#16a34a" />
                  <div>
                    <div style={{ fontSize: '13px', fontWeight: 700, color: '#15803d' }}>Transaction submitted!</div>
                    <div style={{ fontSize: '11px', color: '#166534' }}>Check explorer for confirmation.</div>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSend}>
                  {/* Token selector */}
                  {item.chain.eurc && (
                    <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
                      {(['USDC', 'EURC'] as const).map(t => (
                        <button key={t} type="button" onClick={() => setSendToken(t)}
                          style={{ flex: 1, padding: '8px', borderRadius: '8px', border: `2px solid ${sendToken === t ? 'var(--accent)' : 'var(--line)'}`, background: sendToken === t ? 'var(--mint)' : 'var(--canvas)', color: sendToken === t ? '#1d5c3a' : 'var(--muted)', fontWeight: 700, fontSize: '13px', cursor: 'pointer' }}>
                          {t}
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Destination */}
                  <div style={{ marginBottom: '10px' }}>
                    <label style={{ fontSize: '11px', fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', display: 'block', marginBottom: '6px' }}>To Address</label>
                    <input
                      type="text"
                      value={toAddress}
                      onChange={e => setToAddress(e.target.value)}
                      placeholder="0x... or wallet address"
                      required
                      style={{ width: '100%', padding: '10px 12px', borderRadius: '9px', border: '1.5px solid var(--line)', background: 'var(--canvas)', color: 'var(--ink)', fontSize: '13px', fontFamily: 'DM Mono, monospace', boxSizing: 'border-box', outline: 'none' }}
                    />
                  </div>

                  {/* Amount */}
                  <div style={{ marginBottom: '12px' }}>
                    <label style={{ fontSize: '11px', fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', display: 'block', marginBottom: '6px' }}>Amount ({sendToken})</label>
                    <div style={{ position: 'relative' }}>
                      <input
                        type="number"
                        value={sendAmount}
                        onChange={e => setSendAmount(e.target.value)}
                        placeholder="0.00"
                        min="0.01" step="0.01"
                        required
                        style={{ width: '100%', padding: '10px 60px 10px 12px', borderRadius: '9px', border: '1.5px solid var(--line)', background: 'var(--canvas)', color: 'var(--ink)', fontSize: '14px', fontWeight: 700, boxSizing: 'border-box', outline: 'none' }}
                      />
                      <span style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', fontSize: '12px', fontWeight: 700, color: 'var(--muted)' }}>{sendToken}</span>
                    </div>
                    <button type="button"
                      onClick={() => setSendAmount(sendToken === 'USDC' ? item.usdcBalance : (item.eurcBalance || '0'))}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--accent)', fontSize: '11px', fontWeight: 700, marginTop: '4px', padding: 0 }}>
                      Max: {sendToken === 'USDC' ? `$${usdcAmt.toFixed(2)}` : `€${eurcAmt.toFixed(2)}`}
                    </button>
                  </div>

                  {sendError && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 12px', background: '#ffe7e8', borderRadius: '9px', marginBottom: '10px', fontSize: '12px', color: 'var(--danger)' }}>
                      <AlertCircle size={13} /> {sendError}
                    </div>
                  )}

                  <button type="submit" disabled={sending || !toAddress || !sendAmount} className="button lime"
                    style={{ width: '100%', justifyContent: 'center', fontSize: '14px', padding: '12px', gap: '8px', opacity: (!toAddress || !sendAmount) ? 0.6 : 1 }}>
                    {sending
                      ? <><Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} /> Waiting for PIN...</>
                      : <><ArrowUpRight size={14} /> Send {sendAmount ? `${sendAmount} ${sendToken}` : sendToken}</>}
                  </button>
                </form>
              )}
            </div>
          ) : (
            <div style={{ padding: '16px', background: 'var(--canvas)', borderRadius: '10px', border: '1px solid var(--line)', textAlign: 'center', color: 'var(--muted)', fontSize: '13px' }}>
              No wallet on this chain yet.<br />
              <span style={{ fontSize: '12px' }}>Use "⚡ Create All Wallets" to create one.</span>
            </div>
          )}
        </div>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
    </div>
  )
}
