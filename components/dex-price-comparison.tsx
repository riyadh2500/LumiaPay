'use client'

import { useState, useEffect } from 'react'
import { TrendingUp, Loader2 } from 'lucide-react'

interface DexRate {
  dexName: string
  logo: string
  estimatedOutput: string
  priceImpact: number
  gasCost: string
  isBest: boolean
  enabled: boolean
}

interface Props {
  chainId: number
  tokenIn: string
  tokenOut: string
  amountIn: string
  availableDexes: Record<string, any>
}

export default function DexPriceComparison({ 
  chainId, 
  tokenIn, 
  tokenOut, 
  amountIn,
  availableDexes 
}: Props) {
  const [rates, setRates] = useState<DexRate[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!amountIn || Number(amountIn) <= 0) {
      setRates([])
      return
    }

    // Simulate fetching rates from multiple DEXes
    // In production, you'd call quoter contracts or DEX aggregator APIs
    const fetchRates = async () => {
      setLoading(true)
      
      // Mock rates - replace with actual quoter calls
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      const mockRates: DexRate[] = Object.entries(availableDexes)
        .filter(([_, dex]: [string, any]) => dex?.enabled)
        .map(([key, dex]: [string, any], index) => {
          const baseOutput = Number(amountIn) * 0.98 // 2% slippage
          const variation = (Math.random() - 0.5) * 0.02 // ±1% variation
          const output = baseOutput * (1 + variation)
          
          return {
            dexName: dex.name,
            logo: dex.logo,
            estimatedOutput: output.toFixed(6),
            priceImpact: 0.5 + Math.random() * 1.5, // 0.5-2%
            gasCost: (0.001 + Math.random() * 0.002).toFixed(4), // ETH
            isBest: false,
            enabled: true,
          }
        })
      
      // Mark the best rate
      if (mockRates.length > 0) {
        const bestIndex = mockRates.reduce((maxIdx, rate, idx, arr) => 
          Number(rate.estimatedOutput) > Number(arr[maxIdx].estimatedOutput) ? idx : maxIdx, 0
        )
        mockRates[bestIndex].isBest = true
      }
      
      setRates(mockRates.sort((a, b) => Number(b.estimatedOutput) - Number(a.estimatedOutput)))
      setLoading(false)
    }

    fetchRates()
  }, [chainId, tokenIn, tokenOut, amountIn, availableDexes])

  if (!amountIn || Number(amountIn) <= 0) return null

  return (
    <div style={{ 
      marginBottom: '16px',
      padding: '16px',
      borderRadius: '12px',
      background: 'var(--surface)',
      border: '1px solid var(--line)',
    }}>
      <div style={{ 
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        marginBottom: '12px',
      }}>
        <TrendingUp size={14} color="var(--accent)" />
        <h3 style={{ fontSize: '12px', fontWeight: 800, margin: 0 }}>
          Best Rates Comparison
        </h3>
      </div>

      {loading ? (
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          gap: '8px',
          padding: '12px',
          fontSize: '12px',
          color: 'var(--muted)',
        }}>
          <Loader2 size={14} className="spin" />
          Comparing rates...
        </div>
      ) : rates.length > 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {rates.map((rate, idx) => (
            <div
              key={idx}
              style={{
                padding: '10px 12px',
                borderRadius: '8px',
                background: rate.isBest ? 'rgba(200, 255, 112, 0.1)' : 'var(--canvas)',
                border: `1px solid ${rate.isBest ? 'var(--lime)' : 'var(--line)'}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '16px' }}>{rate.logo}</span>
                <div>
                  <div style={{ fontSize: '12px', fontWeight: 700 }}>
                    {rate.dexName}
                    {rate.isBest && (
                      <span style={{ 
                        marginLeft: '6px',
                        fontSize: '10px',
                        fontWeight: 800,
                        color: 'var(--lime)',
                      }}>
                        BEST
                      </span>
                    )}
                  </div>
                  <div style={{ fontSize: '10px', color: 'var(--muted)' }}>
                    Impact: {rate.priceImpact.toFixed(2)}% • Gas: ~{rate.gasCost} ETH
                  </div>
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '13px', fontWeight: 800 }}>
                  {rate.estimatedOutput}
                </div>
                <div style={{ fontSize: '10px', color: 'var(--muted)' }}>
                  estimated
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div style={{ fontSize: '11px', color: 'var(--muted)', padding: '8px 0' }}>
          Enter amount to compare rates
        </div>
      )}

      <div style={{ 
        marginTop: '8px',
        fontSize: '10px',
        color: 'var(--muted)',
        fontStyle: 'italic',
      }}>
        💡 Rates update automatically. Select the DEX with the best rate above.
      </div>
    </div>
  )
}
