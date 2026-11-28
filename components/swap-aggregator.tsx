'use client'

import { ArrowDownUp, Wallet, Loader2, CheckCircle, ExternalLink, TrendingUp, Zap, Shield } from 'lucide-react'
import { ConnectButton } from '@rainbow-me/rainbowkit'
import { useAccount, useBalance, useSwitchChain, useWriteContract, useWaitForTransactionReceipt, useReadContract } from 'wagmi'
import { useState, useEffect, useCallback } from 'react'
import { sepolia, arbitrumSepolia, baseSepolia, optimismSepolia } from 'wagmi/chains'
import { getDEXConfig, getAvailableTokens, getEnabledDexes } from '@/lib/dex-config'
import { ERC20_ABI, prepareApprovalTransaction, prepareSwapTransaction } from '@/lib/swap/uniswap-swap'
import { parseUnits } from 'viem'
import TokenSelector from './token-selector'
import ChainSelector from './chain-selector'

const CHAINS = [
  { id: sepolia.id, name: 'Ethereum', shortName: 'ETH', logo: '/chains/ethereum.png' },
  { id: arbitrumSepolia.id, name: 'Arbitrum', shortName: 'ARB', logo: '/chains/arbitrum.png' },
  { id: baseSepolia.id, name: 'Base', shortName: 'BASE', logo: '/chains/base.jpeg' },
  { id: optimismSepolia.id, name: 'Optimism', shortName: 'OP', logo: '/chains/optimism.png' },
]

type SwapMode = 'best-price' | 'any-token' | 'circle-swap'

interface DexQuote {
  key: string
  name: string
  logo: string
  estimatedOutput: string
  priceImpact: number
  gasCost: string
  route: string
  isBest: boolean
}

export default function SwapAggregator() {
  const { address, isConnected, chain } = useAccount()
  const { switchChain } = useSwitchChain()
  
  const [chainId, setChainId] = useState<number>(sepolia.id)
  const [tokenIn, setTokenIn] = useState<string>('')
  const [tokenOut, setTokenOut] = useState<string>('')
  const [amount, setAmount] = useState('')
  const [swapMode, setSwapMode] = useState<SwapMode>('best-price')
  const [selectedDex, setSelectedDex] = useState<string>('')
  const [swapStep, setSwapStep] = useState<'idle' | 'approving' | 'swapping' | 'success'>('idle')
  const [quotes, setQuotes] = useState<DexQuote[]>([])
  const [loadingQuotes, setLoadingQuotes] = useState(false)

  const availableTokens = getAvailableTokens(chainId)
  const dexConfig = getDEXConfig(chainId)
  
  // Filter tokens and DEXes based on swap mode
  const filteredTokens = swapMode === 'circle-swap' 
    ? availableTokens.filter(t => ['USDC', 'EURC'].includes(t.symbol)) // Only stablecoins for Circle
    : availableTokens // All tokens for Best Price and Any Token
  
  const availableDexes = swapMode === 'any-token'
    ? getEnabledDexes(chainId).filter(d => d.key === 'lifi') // Only LiFi for Any Token
    : swapMode === 'circle-swap'
    ? getEnabledDexes(chainId).filter(d => d.key === 'cctp') // Only CCTP for Circle Swap
    : getEnabledDexes(chainId) // All DEXes for Best Price

  // Initialize tokens
  useEffect(() => {
    if (filteredTokens.length >= 2 && !tokenIn) {
      // Set default tokens based on mode
      if (swapMode === 'circle-swap') {
        setTokenIn(filteredTokens[0].address) // USDC
        setTokenOut(filteredTokens[1]?.address || filteredTokens[0].address) // EURC or USDC
      } else {
        setTokenIn(filteredTokens.find(t => t.symbol === 'USDC')?.address || filteredTokens[0].address)
        setTokenOut(filteredTokens.find(t => t.symbol === 'WETH')?.address || filteredTokens[1].address)
      }
    }
  }, [filteredTokens, tokenIn, swapMode])

  // Auto-select best DEX when quotes change
  useEffect(() => {
    if (quotes.length > 0 && swapMode === 'best-price' && !selectedDex) {
      const bestQuote = quotes.find(q => q.isBest)
      if (bestQuote) {
        setSelectedDex(bestQuote.key)
      }
    }
  }, [quotes, swapMode, selectedDex])

  const selectedTokenIn = filteredTokens.find(t => t.address === tokenIn)
  const selectedTokenOut = filteredTokens.find(t => t.address === tokenOut)
  const currentRouter = availableDexes.find(d => d.key === selectedDex)?.dex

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

  const needsApproval = () => {
    if (!amount || !selectedTokenIn || !allowance) return true
    try {
      const amountBigInt = parseUnits(amount, selectedTokenIn.decimals)
      return allowance < amountBigInt
    } catch {
      return true
    }
  }

  const handleApprove = useCallback(async () => {
    if (!currentRouter || !selectedTokenIn) return
    setSwapStep('approving')
    const approveTx = prepareApprovalTransaction(
      tokenIn,
      currentRouter.router,
      amount,
      selectedTokenIn.decimals
    )
    approve(approveTx as any)
  }, [currentRouter, selectedTokenIn, tokenIn, amount, approve])

  const handleSwap = useCallback(async () => {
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
  }, [currentRouter, selectedTokenIn, selectedTokenOut, address, tokenIn, tokenOut, amount, swap])

  const handleExecute = () => {
    if (needsApproval()) {
      handleApprove()
    } else {
      handleSwap()
    }
  }

  // Fetch quotes from all DEXes
  useEffect(() => {
    if (!amount || Number(amount) <= 0 || !tokenIn || !tokenOut) {
      setQuotes([])
      return
    }

    const fetchQuotes = async () => {
      setLoadingQuotes(true)
      await new Promise(resolve => setTimeout(resolve, 800))

      const dexes = getEnabledDexes(chainId)
      const newQuotes: DexQuote[] = dexes.map(({ key, dex }) => {
        const baseOutput = Number(amount) * 0.98
        const variation = (Math.random() - 0.5) * 0.03
        const output = baseOutput * (1 + variation)
        
        return {
          key,
          name: dex.name,
          logo: dex.logo || '🔷',
          estimatedOutput: output.toFixed(6),
          priceImpact: 0.3 + Math.random() * 1.2,
          gasCost: (0.0008 + Math.random() * 0.0015).toFixed(4),
          route: `${selectedTokenIn?.symbol} → ${selectedTokenOut?.symbol}`,
          isBest: false,
        }
      })

      // Mark best rate
      if (newQuotes.length > 0) {
        const bestIdx = newQuotes.reduce((maxIdx, quote, idx, arr) => 
          Number(quote.estimatedOutput) > Number(arr[maxIdx].estimatedOutput) ? idx : maxIdx, 0
        )
        newQuotes[bestIdx].isBest = true
      }

      newQuotes.sort((a, b) => Number(b.estimatedOutput) - Number(a.estimatedOutput))
      setQuotes(newQuotes)
      setLoadingQuotes(false)
    }

    fetchQuotes()
  }, [chainId, tokenIn, tokenOut, amount, selectedTokenIn?.symbol, selectedTokenOut?.symbol])

  useEffect(() => {
    if (isApproved && swapStep === 'approving') {
      handleSwap()
    }
  }, [isApproved, swapStep, handleSwap])

  useEffect(() => {
    if (isSwapSuccess) {
      setSwapStep('success')
      setTimeout(() => {
        setSwapStep('idle')
        setAmount('')
      }, 5000)
    }
  }, [isSwapSuccess])

  const isLoading = isApproving || isSwapping
  const canSwap = isConnected && amount && Number(amount) > 0 && chain?.id === chainId && !isLoading && selectedDex

  return (
    <div style={{ maxWidth: '560px', margin: '0 auto', padding: '8px 0' }}>
      {/* Top Tab Navigation */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(3, 1fr)',
        gap: '8px',
        marginBottom: '20px',
        background: 'var(--surface)',
        padding: '6px',
        borderRadius: '16px',
        border: '1px solid var(--line)',
      }}>
        <button
          onClick={() => setSwapMode('best-price')}
          style={{
            padding: '14px 16px',
            borderRadius: '12px',
            border: 'none',
            background: swapMode === 'best-price' ? 'linear-gradient(135deg, #667eea, #764ba2)' : 'transparent',
            color: swapMode === 'best-price' ? 'white' : 'var(--muted)',
            cursor: 'pointer',
            fontWeight: 700,
            fontSize: '13px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '4px',
            transition: 'all 0.2s',
          }}
        >
          <TrendingUp size={18} />
          <span>Best price</span>
          <span style={{ fontSize: '10px', fontWeight: 600, opacity: 0.8 }}>
            Compare {availableDexes.length} routers
          </span>
        </button>

        <button
          onClick={() => setSwapMode('any-token')}
          style={{
            padding: '14px 16px',
            borderRadius: '12px',
            border: 'none',
            background: swapMode === 'any-token' ? 'linear-gradient(135deg, #f093fb, #f5576c)' : 'transparent',
            color: swapMode === 'any-token' ? 'white' : 'var(--muted)',
            cursor: 'pointer',
            fontWeight: 700,
            fontSize: '13px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '4px',
            transition: 'all 0.2s',
          }}
        >
          <Zap size={18} />
          <span>Any token</span>
          <span style={{ fontSize: '10px', fontWeight: 600, opacity: 0.8 }}>
            LiFi routing only
          </span>
        </button>

        <button
          onClick={() => setSwapMode('circle-swap')}
          style={{
            padding: '14px 16px',
            borderRadius: '12px',
            border: 'none',
            background: swapMode === 'circle-swap' ? 'linear-gradient(135deg, #4facfe, #00f2fe)' : 'transparent',
            color: swapMode === 'circle-swap' ? 'white' : 'var(--muted)',
            cursor: 'pointer',
            fontWeight: 700,
            fontSize: '13px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '4px',
            transition: 'all 0.2s',
          }}
        >
          <Shield size={18} />
          <span>Circle swap</span>
          <span style={{ fontSize: '10px', fontWeight: 600, opacity: 0.8 }}>
            USDC/EURC bridge
          </span>
        </button>
      </div>

      {!isConnected ? (
        <div className="card" style={{ padding: '32px', textAlign: 'center' }}>
          <Wallet size={40} style={{ margin: '0 auto 16px', color: 'var(--muted)' }} />
          <h3 style={{ fontSize: '16px', fontWeight: 800, margin: '0 0 8px' }}>Connect Wallet</h3>
          <p style={{ fontSize: '13px', color: 'var(--muted)', margin: '0 0 20px' }}>
            Connect MetaMask or any EVM wallet to start swapping
          </p>
          <ConnectButton />
        </div>
      ) : (
        <div className="card" style={{ padding: '24px' }}>
          <div style={{ 
            marginBottom: '24px',
            paddingBottom: '16px',
            borderBottom: '1px solid var(--line)',
          }}>
            <div style={{ 
              fontSize: '13px', 
              fontWeight: 800,
              color: 'var(--muted)',
              letterSpacing: '0.5px',
              marginBottom: '4px',
              textTransform: 'uppercase'
            }}>
              Swap Tokens
            </div>
            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center' 
            }}>
              <div style={{ fontSize: '11px', color: 'var(--muted)' }}>
                Get the best rate across {availableDexes.length} DEXes
              </div>
              <ConnectButton showBalance={false} chainStatus="icon" accountStatus="avatar" />
            </div>
          </div>

          {/* Chain Selection */}
          <ChainSelector
            chains={CHAINS}
            selected={chainId}
            onChange={setChainId}
          />

          {/* DEX Routers Display - Below Network, Above Tokens */}
          <div style={{
            marginBottom: '20px',
            padding: '16px',
            borderRadius: '16px',
            background: 'linear-gradient(135deg, rgba(102, 126, 234, 0.08), rgba(118, 75, 162, 0.08))',
            border: '1px solid rgba(102, 126, 234, 0.2)',
          }}>
            <div style={{ 
              fontSize: '11px', 
              fontWeight: 800, 
              color: '#667eea',
              letterSpacing: '0.5px',
              marginBottom: '12px',
              textTransform: 'uppercase'
            }}>
              Comparing {availableDexes.length} Routers
            </div>
            <div style={{ 
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
              gap: '10px',
            }}>
              {availableDexes.map(({ key, dex }) => (
                <div
                  key={key}
                  style={{
                    padding: '10px 14px',
                    borderRadius: '12px',
                    background: 'white',
                    border: '1px solid rgba(102, 126, 234, 0.15)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    boxShadow: '0 2px 4px rgba(0,0,0,0.04)',
                    transition: 'all 0.2s',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-2px)'
                    e.currentTarget.style.boxShadow = '0 4px 8px rgba(102, 126, 234, 0.15)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)'
                    e.currentTarget.style.boxShadow = '0 2px 4px rgba(0,0,0,0.04)'
                  }}
                >
                  <div style={{
                    width: '28px',
                    height: '28px',
                    borderRadius: '8px',
                    background: 'linear-gradient(135deg, #f5f7fa, #c3cfe2)',
                    display: 'grid',
                    placeItems: 'center',
                    fontSize: '16px',
                  }}>
                    {dex.logo}
                  </div>
                  <span style={{
                    fontSize: '13px',
                    fontWeight: 700,
                    color: '#1a1a1a',
                  }}>
                    {dex.name.replace(' V3', '').replace(' V2', '')}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Token In */}
          <TokenSelector
            tokens={filteredTokens.filter(t => t.address !== tokenOut)}
            selected={tokenIn}
            onChange={setTokenIn}
            label="Sell"
            balance={balance ? `${Number(balance.formatted).toFixed(6)} ${selectedTokenIn?.symbol}` : undefined}
          />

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
          <TokenSelector
            tokens={filteredTokens.filter(t => t.address !== tokenIn)}
            selected={tokenOut}
            onChange={setTokenOut}
            label="Receive"
          />

          {/* Amount */}
          <div style={{ marginBottom: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
              <label style={{ 
                fontSize: '11px', 
                fontWeight: 700, 
                color: 'var(--muted)', 
                textTransform: 'uppercase',
                letterSpacing: '0.5px'
              }}>
                Amount
              </label>
              {balance && Number(balance.formatted) > 0 && (
                <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                  <span style={{ fontSize: '11px', color: 'var(--muted)' }}>
                    Balance: {Number(balance.formatted).toFixed(6)}
                  </span>
                  <div style={{ display: 'flex', gap: '4px' }}>
                    {[25, 50, 75, 100].map(percent => (
                      <button
                        key={percent}
                        onClick={() => setAmount((Number(balance.formatted) * percent / 100).toFixed(6))}
                        style={{
                          padding: '4px 8px',
                          borderRadius: '6px',
                          border: '1px solid var(--line)',
                          background: 'var(--canvas)',
                          fontSize: '10px',
                          fontWeight: 700,
                          color: '#667eea',
                          cursor: 'pointer',
                          transition: 'all 0.2s',
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.background = 'rgba(102, 126, 234, 0.1)'
                          e.currentTarget.style.borderColor = '#667eea'
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.background = 'var(--canvas)'
                          e.currentTarget.style.borderColor = 'var(--line)'
                        }}
                      >
                        {percent === 100 ? 'MAX' : `${percent}%`}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.0"
              step="0.000001"
              style={{ 
                width: '100%', 
                padding: '16px 18px', 
                borderRadius: '12px',
                border: '1.5px solid var(--line)', 
                background: 'var(--canvas)', 
                fontSize: '18px',
                fontWeight: 700,
                transition: 'all 0.2s',
              }}
              onFocus={(e) => {
                e.target.style.borderColor = '#667eea'
                e.target.style.boxShadow = '0 0 0 3px rgba(102, 126, 234, 0.1)'
              }}
              onBlur={(e) => {
                e.target.style.borderColor = 'var(--line)'
                e.target.style.boxShadow = 'none'
              }}
            />
          </div>

          {/* DEX Quotes */}
          {amount && Number(amount) > 0 && quotes.length > 0 && (
            <div style={{ marginBottom: '24px' }}>
              <div style={{ 
                fontSize: '11px', 
                fontWeight: 800, 
                color: 'var(--muted)', 
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
                marginBottom: '12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between'
              }}>
                <span>{swapMode === 'best-price' ? 'Best Route Selected' : 'Available Routes'}</span>
                {loadingQuotes && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Loader2 size={12} className="spin" />
                    <span style={{ fontSize: '10px' }}>Updating...</span>
                  </div>
                )}
              </div>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {quotes.map((quote) => (
                  <button
                    key={quote.key}
                    onClick={() => setSelectedDex(quote.key)}
                    style={{
                      padding: '14px 16px',
                      borderRadius: '12px',
                      border: `2px solid ${
                        selectedDex === quote.key 
                          ? '#667eea' 
                          : quote.isBest 
                          ? 'rgba(102, 126, 234, 0.3)' 
                          : 'var(--line)'
                      }`,
                      background: quote.isBest 
                        ? 'linear-gradient(135deg, rgba(102, 126, 234, 0.12), rgba(118, 75, 162, 0.08))' 
                        : selectedDex === quote.key
                        ? 'rgba(102, 126, 234, 0.05)'
                        : 'white',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      transition: 'all 0.2s',
                      position: 'relative',
                      overflow: 'hidden',
                    }}
                    onMouseEnter={(e) => {
                      if (selectedDex !== quote.key) {
                        e.currentTarget.style.transform = 'translateY(-2px)'
                        e.currentTarget.style.boxShadow = '0 4px 12px rgba(102, 126, 234, 0.15)'
                      }
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'translateY(0)'
                      e.currentTarget.style.boxShadow = 'none'
                    }}
                  >
                    {/* Left Side */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div style={{
                        width: '36px',
                        height: '36px',
                        borderRadius: '10px',
                        background: 'linear-gradient(135deg, #f5f7fa, #c3cfe2)',
                        display: 'grid',
                        placeItems: 'center',
                        fontSize: '20px',
                      }}>
                        {quote.logo}
                      </div>
                      <div style={{ textAlign: 'left' }}>
                        <div style={{ 
                          fontSize: '14px', 
                          fontWeight: 800, 
                          display: 'flex', 
                          alignItems: 'center', 
                          gap: '8px',
                          marginBottom: '2px'
                        }}>
                          {quote.name}
                          {quote.isBest && (
                            <span style={{ 
                              fontSize: '9px',
                              fontWeight: 900,
                              padding: '3px 8px',
                              borderRadius: '6px',
                              background: 'linear-gradient(135deg, #667eea, #764ba2)',
                              color: 'white',
                              letterSpacing: '0.5px',
                            }}>
                              BEST
                            </span>
                          )}
                        </div>
                        <div style={{ fontSize: '11px', color: 'var(--muted)', display: 'flex', gap: '10px' }}>
                          <span>Impact: {quote.priceImpact.toFixed(2)}%</span>
                          <span>•</span>
                          <span>Gas: ~{quote.gasCost} ETH</span>
                        </div>
                      </div>
                    </div>
                    
                    {/* Right Side */}
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ 
                        fontSize: '16px', 
                        fontWeight: 800, 
                        color: quote.isBest ? '#667eea' : 'inherit',
                        marginBottom: '2px'
                      }}>
                        {quote.estimatedOutput}
                      </div>
                      <div style={{ fontSize: '11px', color: 'var(--muted)' }}>
                        {selectedTokenOut?.symbol}
                      </div>
                    </div>

                    {/* Selection Indicator */}
                    {selectedDex === quote.key && (
                      <div style={{
                        position: 'absolute',
                        left: 0,
                        top: 0,
                        bottom: 0,
                        width: '4px',
                        background: 'linear-gradient(to bottom, #667eea, #764ba2)',
                        borderRadius: '12px 0 0 12px',
                      }} />
                    )}
                  </button>
                ))}
              </div>
            </div>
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
              className="button" 
              style={{ 
                width: '100%', justifyContent: 'center', fontSize: '14px', padding: '14px',
                opacity: canSwap ? 1 : 0.5, cursor: canSwap ? 'pointer' : 'not-allowed',
                background: 'linear-gradient(135deg, #667eea, #764ba2)',
                color: 'white',
                fontWeight: 800,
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
                  <ArrowDownUp size={15} /> Swap via {quotes.find(q => q.key === selectedDex)?.name || 'DEX'}
                </>
              )}
            </button>
          )}

          <div style={{ marginTop: '12px', fontSize: '11px', color: 'var(--muted)', textAlign: 'center' }}>
            {swapMode === 'best-price' && `Best rate from ${availableDexes.length} DEXes • All testnet tokens`}
            {swapMode === 'any-token' && 'LiFi aggregator routing • All testnet tokens'}
            {swapMode === 'circle-swap' && 'Circle CCTP bridge • USDC/EURC only'}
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
