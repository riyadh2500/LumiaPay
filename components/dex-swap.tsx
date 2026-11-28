'use client'

import { ArrowDownUp, Wallet, Loader2, CheckCircle, ExternalLink } from 'lucide-react'
import { ConnectButton } from '@rainbow-me/rainbowkit'
import { useAccount, useBalance, useSwitchChain, useWriteContract, useWaitForTransactionReceipt, useReadContract } from 'wagmi'
import { useState, useEffect } from 'react'
import { sepolia, arbitrumSepolia, baseSepolia, optimismSepolia } from 'wagmi/chains'
import { getDEXConfig, getAvailableTokens } from '@/lib/dex-config'
import { ERC20_ABI, prepareApprovalTransaction, prepareSwapTransaction } from '@/lib/swap/uniswap-swap'
import { parseUnits } from 'viem'
import DexPriceComparison from './dex-price-comparison'

const CHAINS = [
  { id: sepolia.id, name: 'Ethereum Sepolia', logo: '/chains/ethereum.png' },
  { id: arbitrumSepolia.id, name: 'Arbitrum Sepolia', logo: '/chains/arbitrum.png' },
  { id: baseSepolia.id, name: 'Base Sepolia', logo: '/chains/base.jpeg' },
  { id: optimismSepolia.id, name: 'Optimism Sepolia', logo: '/chains/optimism.png' },
]

export default function DEXSwap() {
  const { address, isConnected, chain } = useAccount()
  const { switchChain } = useSwitchChain()
  
  const [chainId, setChainId] = useState<number>(sepolia.id)
  const [tokenIn, setTokenIn] = useState<string>('')
  const [tokenOut, setTokenOut] = useState<string>('')
  const [amount, setAmount] = useState('')
  const [selectedDex, setSelectedDex] = useState<'uniswapV3' | 'pancakeswap' | 'sushiswap'>('uniswapV3')
  const [swapStep, setSwapStep] = useState<'idle' | 'approving' | 'swapping' | 'success'>('idle')

  const availableTokens = getAvailableTokens(chainId)
  const dexConfig = getDEXConfig(chainId)
  const availableDexes = dexConfig?.routers || {}
  const currentRouter = availableDexes[selectedDex]

  // Initialize tokens
  useEffect(() => {
    if (availableTokens.length >= 2 && !tokenIn) {
      setTokenIn(availableTokens[1].address) // USDC
      setTokenOut(availableTokens[0].address) // WETH
    }
  }, [availableTokens, tokenIn])

  const selectedTokenIn = availableTokens.find(t => t.address === tokenIn)
  const selectedTokenOut = availableTokens.find(t => t.address === tokenOut)

  const { data: balance } = useBalance({
    address,
    token: tokenIn as `0x${string}`,
    chainId,
  })

  const { data: allowance } = useReadContract({
    address: tokenIn as `0x${string}`,
    abi: ERC20_ABI,
    functionName: 'allowance',
    args: address && currentRouter?.router
      ? [address, currentRouter.router as `0x${string}`] 
      : undefined,
    chainId,
  })

  const { writeContract: approve, data: approveHash } = useWriteContract()
  const { writeContract: swap, data: swapHash } = useWriteContract()

  const { isLoading: isApproving, isSuccess: isApproved } = useWaitForTransactionReceipt({ hash: approveHash })
  const { isLoading: isSwapping, isSuccess: isSwapSuccess } = useWaitForTransactionReceipt({ hash: swapHash })

  useEffect(() => {
    if (isApproved && swapStep === 'approving') {
      handleSwap()
    }
  }, [isApproved])

  useEffect(() => {
    if (isSwapSuccess) {
      setSwapStep('success')
      setTimeout(() => {
        setSwapStep('idle')
        setAmount('')
      }, 5000)
    }
  }, [isSwapSuccess])

  const needsApproval = () => {
    if (!amount || !selectedTokenIn || !allowance) return true
    try {
      const amountBigInt = parseUnits(amount, selectedTokenIn.decimals)
      return allowance < amountBigInt
    } catch {
      return true
    }
  }

  const handleApprove = async () => {
    if (!currentRouter || !selectedTokenIn) return
    setSwapStep('approving')
    const approveTx = prepareApprovalTransaction(
      tokenIn,
      currentRouter.router,
      amount,
      selectedTokenIn.decimals
    )
    approve(approveTx as any)
  }

  const handleSwap = async () => {
    if (!currentRouter || !selectedTokenIn || !selectedTokenOut || !address) return
    setSwapStep('swapping')
    const swapTx = prepareSwapTransaction(
      currentRouter.router,
      {
        tokenIn,
        tokenOut,
        amountIn: amount,
        decimalsIn: selectedTokenIn.decimals,
        decimalsOut: selectedTokenOut.decimals,
        recipient: address,
        slippageTolerance: 2,
      }
    )
    swap(swapTx as any)
  }

  const handleExecute = () => {
    if (needsApproval()) {
      handleApprove()
    } else {
      handleSwap()
    }
  }

  const isLoading = isApproving || isSwapping
  const canSwap = isConnected && amount && Number(amount) > 0 && chain?.id === chainId && !isLoading

  return (
    <div style={{ maxWidth: '480px', margin: '0 auto', padding: '8px 0' }}>
      {/* Info Banner */}
      <div style={{
        padding: '14px 16px', borderRadius: '12px', marginBottom: '20px',
        background: 'linear-gradient(135deg, rgba(200, 255, 112, 0.15), rgba(29, 113, 232, 0.1))',
        border: '1.5px solid var(--lime)',
      }}>
        <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--ink)', marginBottom: '4px' }}>
          {currentRouter?.logo} {currentRouter?.name || 'Multi-DEX'} Testnet Swaps
        </div>
        <div style={{ fontSize: '12px', color: 'var(--muted)' }}>
          Connect your wallet to swap tokens across multiple DEX platforms
        </div>
      </div>

      {!isConnected && (
        <div className="card" style={{ padding: '32px', textAlign: 'center' }}>
          <Wallet size={40} style={{ margin: '0 auto 16px', color: 'var(--muted)' }} />
          <h3 style={{ fontSize: '16px', fontWeight: 800, margin: '0 0 8px' }}>Connect Wallet</h3>
          <p style={{ fontSize: '13px', color: 'var(--muted)', margin: '0 0 20px' }}>
            Connect MetaMask or any EVM wallet
          </p>
          <ConnectButton />
        </div>
      )}

      {isConnected && (
        <div className="card" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h2 style={{ fontSize: '16px', fontWeight: 800, margin: 0 }}>Swap Tokens</h2>
            <ConnectButton showBalance={false} chainStatus="icon" accountStatus="avatar" />
          </div>

          {/* Chain Selection */}
          <div style={{ marginBottom: '16px' }}>
            <label style={{ fontSize: '11px', fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', marginBottom: '6px', display: 'block' }}>Network</label>
            <select
              value={chainId}
              onChange={(e) => setChainId(Number(e.target.value))}
              style={{ 
                width: '100%', padding: '12px 14px', borderRadius: '10px',
                border: '1.5px solid var(--line)', background: 'var(--canvas)',
                fontSize: '14px', fontWeight: 700, cursor: 'pointer'
              }}
            >
              {CHAINS.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          {/* DEX Selection */}
          <div style={{ marginBottom: '16px' }}>
            <label style={{ fontSize: '11px', fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', marginBottom: '6px', display: 'block' }}>DEX Platform</label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
              {Object.entries(availableDexes).map(([key, dex]: [string, any]) => {
                if (!dex?.enabled) return null
                const isSelected = selectedDex === key
                return (
                  <button
                    key={key}
                    onClick={() => setSelectedDex(key as any)}
                    style={{
                      padding: '10px 8px',
                      borderRadius: '10px',
                      border: `2px solid ${isSelected ? 'var(--lime)' : 'var(--line)'}`,
                      background: isSelected ? 'rgba(200, 255, 112, 0.1)' : 'var(--canvas)',
                      cursor: 'pointer',
                      fontSize: '13px',
                      fontWeight: 700,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px',
                      transition: 'all 0.2s',
                    }}
                  >
                    <span style={{ fontSize: '16px' }}>{dex.logo}</span>
                    <span>{dex.name.split(' ')[0]}</span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Token In */}
          <div style={{ marginBottom: '12px' }}>
            <label style={{ fontSize: '11px', fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', marginBottom: '6px', display: 'block' }}>From</label>
            <select
              value={tokenIn}
              onChange={(e) => setTokenIn(e.target.value)}
              style={{ 
                width: '100%', padding: '12px 14px', borderRadius: '10px',
                border: '1.5px solid var(--line)', background: 'var(--canvas)',
                fontSize: '14px', fontWeight: 700, cursor: 'pointer'
              }}
            >
              {availableTokens.filter(t => t.address !== tokenOut).map(token => (
                <option key={token.address} value={token.address}>{token.symbol}</option>
              ))}
            </select>
            {balance && (
              <div style={{ fontSize: '11px', color: 'var(--muted)', marginTop: '4px' }}>
                Balance: {Number(balance.formatted).toFixed(6)} {selectedTokenIn?.symbol}
              </div>
            )}
          </div>

          {/* Swap Arrow */}
          <div style={{ display: 'flex', justifyContent: 'center', margin: '8px 0' }}>
            <button
              onClick={() => { setTokenIn(tokenOut); setTokenOut(tokenIn) }}
              style={{ 
                width: '32px', height: '32px', borderRadius: '50%',
                border: '2px solid var(--line)', background: 'var(--surface)',
                display: 'grid', placeItems: 'center', cursor: 'pointer'
              }}
            >
              <ArrowDownUp size={14} color="var(--muted)" />
            </button>
          </div>

          {/* Token Out */}
          <div style={{ marginBottom: '16px' }}>
            <label style={{ fontSize: '11px', fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', marginBottom: '6px', display: 'block' }}>To</label>
            <select
              value={tokenOut}
              onChange={(e) => setTokenOut(e.target.value)}
              style={{ 
                width: '100%', padding: '12px 14px', borderRadius: '10px',
                border: '1.5px solid var(--line)', background: 'var(--canvas)',
                fontSize: '14px', fontWeight: 700, cursor: 'pointer'
              }}
            >
              {availableTokens.filter(t => t.address !== tokenIn).map(token => (
                <option key={token.address} value={token.address}>{token.symbol}</option>
              ))}
            </select>
          </div>

          {/* Amount */}
          <div style={{ marginBottom: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
              <label style={{ fontSize: '11px', fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase' }}>Amount</label>
              {balance && Number(balance.formatted) > 0 && (
                <button
                  onClick={() => setAmount(balance.formatted)}
                  style={{ fontSize: '10px', fontWeight: 800, color: 'var(--accent)', background: 'transparent', border: 'none', cursor: 'pointer' }}
                >
                  MAX
                </button>
              )}
            </div>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.0"
              step="0.000001"
              style={{ 
                width: '100%', padding: '12px 14px', borderRadius: '10px',
                border: '1.5px solid var(--line)', background: 'var(--canvas)', fontSize: '14px'
              }}
            />
          </div>

          {/* Price Comparison */}
          {amount && Number(amount) > 0 && (
            <DexPriceComparison
              chainId={chainId}
              tokenIn={tokenIn}
              tokenOut={tokenOut}
              amountIn={amount}
              availableDexes={availableDexes}
            />
          )}

          {/* Success Message */}
          {swapStep === 'success' && (
            <div style={{ 
              marginBottom: '16px', padding: '12px', borderRadius: '10px',
              background: 'var(--mint)', border: '1px solid #1d5c3a', display: 'flex', alignItems: 'center', gap: '10px'
            }}>
              <CheckCircle size={18} color="#1d5c3a" />
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: '12px', fontWeight: 700, color: '#1d5c3a' }}>Swap Successful!</div>
                {swapHash && (
                  <a 
                    href={`https://sepolia.etherscan.io/tx/${swapHash}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ fontSize: '11px', color: '#1d5c3a', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '2px' }}
                  >
                    View transaction <ExternalLink size={10} />
                  </a>
                )}
              </div>
            </div>
          )}

          {/* Action Button */}
          {chain?.id !== chainId ? (
            <button 
              onClick={() => switchChain?.({ chainId })}
              className="button" 
              style={{ width: '100%', justifyContent: 'center', fontSize: '14px', padding: '12px', background: 'var(--accent)' }}
            >
              Switch to {CHAINS.find(c => c.id === chainId)?.name}
            </button>
          ) : (
            <button 
              onClick={handleExecute}
              disabled={!canSwap}
              className="button lime" 
              style={{ 
                width: '100%', justifyContent: 'center', fontSize: '14px', padding: '12px',
                opacity: canSwap ? 1 : 0.5, cursor: canSwap ? 'pointer' : 'not-allowed'
              }}
            >
              {isLoading ? (
                <>
                  <Loader2 size={15} className="spin" />
                  {swapStep === 'approving' ? 'Approving...' : 'Swapping...'}
                </>
              ) : needsApproval() ? (
                `Approve ${selectedTokenIn?.symbol}`
              ) : (
                <>
                  <ArrowDownUp size={15} /> Swap
                </>
              )}
            </button>
          )}

          <div style={{ marginTop: '12px', fontSize: '11px', color: 'var(--muted)', textAlign: 'center' }}>
            Powered by {currentRouter?.name || 'Multiple DEX'} • 2% Slippage Tolerance
          </div>
        </div>
      )}

      {/* Get Testnet Tokens */}
      {isConnected && (
        <div className="card" style={{ padding: '20px', marginTop: '16px' }}>
          <h3 style={{ fontSize: '13px', fontWeight: 800, marginBottom: '10px' }}>💰 Get Testnet Tokens</h3>
          <p style={{ fontSize: '12px', color: 'var(--muted)', margin: '0 0 12px' }}>
            Need testnet tokens? Get free USDC from Circle Faucet:
          </p>
          <a 
            href="https://faucet.circle.com/" 
            target="_blank" 
            rel="noopener noreferrer"
            className="button lime"
            style={{ width: '100%', justifyContent: 'center', fontSize: '13px', padding: '10px', textDecoration: 'none', display: 'inline-flex' }}
          >
            Open Circle Faucet →
          </a>
        </div>
      )}
    </div>
  )
}
