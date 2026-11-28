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
  nativeBalance: string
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
}

// Native token info per chain
const NATIVE_TOKEN_INFO: Record<string, { symbol: string; name: string; decimals: number }> = {
  'ARC-TESTNET':  { symbol: 'ARC', name: 'Arc', decimals: 18 },
  'ETH-SEPOLIA':  { symbol: 'ETH', name: 'Ethereum', decimals: 18 },
  'ARB-SEPOLIA':  { symbol: 'ETH', name: 'Ethereum', decimals: 18 },
  'BASE-SEPOLIA': { symbol: 'ETH', name: 'Ethereum', decimals: 18 },
  'OP-SEPOLIA':   { symbol: 'ETH', name: 'Ethereum', decimals: 18 },
  'MATIC-AMOY':   { symbol: 'MATIC', name: 'Polygon', decimals: 18 },
  'AVAX-FUJI':    { symbol: 'AVAX', name: 'Avalanche', decimals: 18 },
  'MONAD-TESTNET':{ symbol: 'MON', name: 'Monad', decimals: 18 },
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
  const [sendToken, setSendToken] = useState<'USDC' | 'EURC' | 'NATIVE'>('USDC')
  const [toAddress, setToAddress] = useState('')
  const [sendAmount, setSendAmount] = useState('')
  const [sending, setSending] = useState(false)
  const [sendError, setSendError] = useState('')
  const [sendSuccess, setSendSuccess] = useState(false)
  const [copied, setCopied] = useState(false)

  const usdcAmt = parseFloat(item.usdcBalance || '0')
  const eurcAmt = parseFloat(item.eurcBalance || '0')
  const nativeAmt = parseFloat(item.nativeBalance || '0')
  const explorer = EXPLORER_MAP[item.chain.id]
  const blockchain = CHAIN_BLOCKCHAIN_MAP[item.chain.id]
  const nativeInfo = NATIVE_TOKEN_INFO[item.chain.id]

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
    
    // Validate amount
    const amount = parseFloat(sendAmount);
    const maxBalance = sendToken === 'NATIVE' 
      ? nativeAmt 
      : parseFloat(sendToken === 'USDC' ? item.usdcBalance : (item.eurcBalance || '0'));
    
    if (amount > maxBalance) {
      setSendError(`Amount exceeds balance. Max: ${maxBalance.toFixed(sendToken === 'NATIVE' ? 4 : 2)} ${sendToken === 'NATIVE' ? nativeInfo?.symbol : sendToken}`);
      return;
    }
    
    if (amount <= 0) {
      setSendError('Amount must be greater than 0');
      return;
    }
    
    if (amount >= maxBalance - 0.1) {
      setSendError(`Cannot send entire balance. Please leave a small amount for gas fees.`);
      return;
    }
    
    setSending(true)

    try {
      const res = await fetch('/api/circle/withdraw', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          walletId: item.walletId,
          destinationAddress: toAddress.trim(),
          amount: sendAmount,
          symbol: sendToken === 'NATIVE' ? nativeInfo?.symbol : sendToken,
          blockchain,
          isNative: sendToken === 'NATIVE',
        }),
      })
      
      const data = await res.json()
      
      if (!res.ok) {
        console.error('[Send] API error:', { status: res.status, data });
        const errorMsg = data.error || data.message || `HTTP ${res.status}: Request failed`;
        setSendError(errorMsg);
        setSending(false);
        return;
      }

      if (!data.challengeId || !data.userToken || !data.encryptionKey) {
        console.error('[Send] Invalid response:', data);
        setSendError('Invalid response from server');
        setSending(false);
        return;
      }

      console.log('[Send] Challenge created:', data.challengeId);

      // Execute Circle SDK challenge
      const circleAppId = process.env.NEXT_PUBLIC_CIRCLE_APP_ID;
      if (!circleAppId) {
        throw new Error('Circle App ID not configured');
      }

      console.log('[Send] Loading Circle SDK...');
      const { loadCircleSDK } = await import('@/lib/circle/sdk')
      const W3SSdk = await loadCircleSDK()
      
      console.log('[Send] Initializing SDK with App ID:', circleAppId.slice(0, 8) + '...');
      const sdk = new W3SSdk({ appSettings: { appId: circleAppId } })
      
      console.log('[Send] Getting device ID...');
      await sdk.getDeviceId()
      
      console.log('[Send] Setting authentication...');
      sdk.setAuthentication({ userToken: data.userToken, encryptionKey: data.encryptionKey })

      console.log('[Send] Executing challenge:', data.challengeId);

      await new Promise<void>((resolve, reject) => {
        sdk.execute(data.challengeId, (err: any) => {
          if (err) {
            console.error('[Send] SDK execute error:', {
              error: err,
              message: err?.message,
              code: err?.code,
              type: typeof err,
              keys: Object.keys(err || {}),
            });
            
            // Parse the actual error
            const errorStr = JSON.stringify(err);
            const errorCode = err?.code;
            console.error('[Send] SDK error stringified:', errorStr);
            
            // Handle specific Circle error codes
            if (errorCode === 155258) {
              // Paymaster insufficient balance - Circle's own calculation
              reject(new Error(`Circle Paymaster cannot process this amount. Try sending less than ${(parseFloat(sendAmount) * 0.8).toFixed(2)} ${sendToken} to leave more buffer for gas.`));
            } else if (errorCode === 155701) {
              // User cancelled
              reject(new Error('Transaction cancelled'));
            } else if (errorStr.includes('insufficient') || err?.message?.includes('insufficient')) {
              reject(new Error(`Insufficient balance for Circle Paymaster. Try a smaller amount (max ${(parseFloat(item.usdcBalance) * 0.5).toFixed(2)} ${sendToken} recommended).`));
            } else if (errorStr.includes('cancel') || err?.message?.includes('cancel')) {
              reject(new Error('Transaction cancelled by user'));
            } else if (errorStr.includes('timeout') || err?.message?.includes('timeout')) {
              reject(new Error('PIN entry timeout. Please try again.'));
            } else {
              reject(new Error(err?.message || errorStr || 'Transaction signing failed'));
            }
          } else {
            console.log('[Send] Transaction signed successfully');
            resolve();
          }
        })
      })

      setSendSuccess(true)
      setToAddress('')
      setSendAmount('')
      setTimeout(() => { setSendSuccess(false) }, 3000)
    } catch (err: any) {
      console.error('[Send] Exception:', err);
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
      <div className="card" style={{ width: '100%', maxWidth: '460px', padding: '0', overflow: 'hidden', position: 'relative', background: '#ffffff' }}>

        {/* Header */}
        <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--line)', background: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ width: '44px', height: '44px', borderRadius: '50%', overflow: 'hidden', flexShrink: 0, background: '#f1f5f9', boxShadow: '0 2px 8px rgba(0,0,0,0.10)' }}>
              {(() => {
                const logoMap: Record<string, string> = {
                  'ARC-TESTNET':   '/chains/arc.webp',
                  'ETH-SEPOLIA':   '/chains/ethereum.png',
                  'ARB-SEPOLIA':   '/chains/arbitrum.png',
                  'BASE-SEPOLIA':  '/chains/base.jpeg',
                  'OP-SEPOLIA':    '/chains/optimism.png',
                  'MATIC-AMOY':    '/chains/polygon.png',
                  'AVAX-FUJI':     '/chains/avalanche.png',
                  'MONAD-TESTNET': '/chains/monad.png',
                }
                const src = logoMap[item.chain.id]
                return src
                  ? <img src={src} alt={item.chain.name} style={{ width: '44px', height: '44px', objectFit: 'cover' }} />
                  : <div style={{ width: '44px', height: '44px', display: 'grid', placeItems: 'center', fontSize: '16px', fontWeight: 800, color: item.chain.color }}>{item.chain.shortName.slice(0, 1)}</div>
              })()}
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

        <div style={{ padding: '20px 24px', maxHeight: '70vh', overflowY: 'auto', background: '#ffffff' }}>

          {/* Balances */}
          <div style={{ display: 'grid', gridTemplateColumns: item.chain.eurc ? '1fr 1fr 1fr' : '1fr 1fr', gap: '10px', marginBottom: '20px' }}>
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
            {/* Show native token only for non-Arc chains */}
            {item.chain.id !== 'ARC-TESTNET' && (
              <div style={{ padding: '16px', background: '#fff4e6', borderRadius: '12px', textAlign: 'center' }}>
                <div style={{ fontSize: '11px', fontWeight: 700, color: '#f59e0b', textTransform: 'uppercase', marginBottom: '6px' }}>{nativeInfo?.symbol || 'Native'}</div>
                <div style={{ fontSize: '24px', fontWeight: 800, color: '#92400e', letterSpacing: '-0.5px' }}>{nativeAmt.toFixed(4)}</div>
              </div>
            )}
          </div>

          {/* Wallet Address */}
          {item.address && (
            <div style={{ padding: '12px 14px', background: '#f8fafc', borderRadius: '10px', border: '1px solid var(--line)', marginBottom: '20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
              <div>
                <div style={{ fontSize: '10px', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', marginBottom: '3px' }}>Wallet Address</div>
                <div style={{ fontFamily: 'DM Mono, monospace', fontSize: '12px', color: '#0f172a', fontWeight: 600 }}>
                  {item.address.slice(0, 10)}...{item.address.slice(-8)}
                </div>
              </div>
              <div style={{ display: 'flex', gap: '6px' }}>
                <button onClick={copyAddress} style={{ background: '#ffffff', border: '1px solid var(--line)', borderRadius: '7px', padding: '5px 8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', color: '#64748b', fontWeight: 700 }}>
                  {copied ? <><Check size={11} /> Copied</> : <><Copy size={11} /> Copy</>}
                </button>
                {explorer && (
                  <a href={`${explorer}${item.address}`} target="_blank" rel="noopener noreferrer"
                    style={{ background: '#ffffff', border: '1px solid var(--line)', borderRadius: '7px', padding: '5px 8px', display: 'flex', alignItems: 'center', fontSize: '11px', color: '#64748b' }}>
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
                  <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
                    <button type="button" onClick={() => setSendToken('USDC')}
                      style={{ flex: 1, padding: '8px', borderRadius: '8px', border: `2px solid ${sendToken === 'USDC' ? '#a3e635' : 'var(--line)'}`, background: sendToken === 'USDC' ? '#dcfce7' : '#f8fafc', color: sendToken === 'USDC' ? '#1d5c3a' : 'var(--ink)', fontWeight: 700, fontSize: '13px', cursor: 'pointer' }}>
                      USDC
                    </button>
                    {item.chain.eurc && (
                      <button type="button" onClick={() => setSendToken('EURC')}
                        style={{ flex: 1, padding: '8px', borderRadius: '8px', border: `2px solid ${sendToken === 'EURC' ? '#a3e635' : 'var(--line)'}`, background: sendToken === 'EURC' ? '#dcfce7' : '#f8fafc', color: sendToken === 'EURC' ? '#1d5c3a' : 'var(--ink)', fontWeight: 700, fontSize: '13px', cursor: 'pointer' }}>
                        EURC
                      </button>
                    )}
                    {/* Show native token button only for non-Arc chains */}
                    {item.chain.id !== 'ARC-TESTNET' && (
                      <button type="button" onClick={() => setSendToken('NATIVE')}
                        style={{ flex: 1, padding: '8px', borderRadius: '8px', border: `2px solid ${sendToken === 'NATIVE' ? '#a3e635' : 'var(--line)'}`, background: sendToken === 'NATIVE' ? '#dcfce7' : '#f8fafc', color: sendToken === 'NATIVE' ? '#1d5c3a' : 'var(--ink)', fontWeight: 700, fontSize: '13px', cursor: 'pointer' }}>
                        {nativeInfo?.symbol || 'Native'}
                      </button>
                    )}
                  </div>

                  {/* Destination */}
                  <div style={{ marginBottom: '10px' }}>
                    <label style={{ fontSize: '11px', fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', display: 'block', marginBottom: '6px' }}>To Address</label>
                    <input
                      type="text"
                      value={toAddress}
                      onChange={e => setToAddress(e.target.value)}
                      placeholder="0x... or wallet address"
                      required
                      style={{ width: '100%', padding: '10px 12px', borderRadius: '9px', border: '1.5px solid var(--line)', background: '#ffffff', color: '#0f172a', fontSize: '13px', fontFamily: 'DM Mono, monospace', boxSizing: 'border-box', outline: 'none' }}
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
                        style={{ width: '100%', padding: '10px 60px 10px 12px', borderRadius: '9px', border: '1.5px solid var(--line)', background: '#ffffff', color: '#0f172a', fontSize: '14px', fontWeight: 700, boxSizing: 'border-box', outline: 'none' }}
                      />
                      <span style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', fontSize: '12px', fontWeight: 700, color: '#64748b' }}>{sendToken}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '6px' }}>
                      <button type="button"
                        onClick={() => {
                          const maxBal = sendToken === 'NATIVE' 
                            ? nativeAmt 
                            : parseFloat(sendToken === 'USDC' ? item.usdcBalance : (item.eurcBalance || '0'));
                          setSendAmount(maxBal.toFixed(sendToken === 'NATIVE' ? 6 : 2));
                        }}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--accent)', fontSize: '11px', fontWeight: 700, padding: 0 }}>
                        Max: {sendToken === 'NATIVE' 
                          ? `${nativeAmt.toFixed(4)} ${nativeInfo?.symbol}` 
                          : sendToken === 'USDC' ? `$${usdcAmt.toFixed(2)}` : `€${eurcAmt.toFixed(2)}`}
                      </button>
                    </div>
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
