'use client'

import { ChevronDown } from 'lucide-react'
import { useState, useRef, useEffect } from 'react'
import type { TokenInfo } from '@/lib/dex-config'

interface TokenSelectorProps {
  tokens: TokenInfo[]
  selected: string
  onChange: (address: string) => void
  label: string
  balance?: string
}

export default function TokenSelector({ tokens, selected, onChange, label, balance }: TokenSelectorProps) {
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)
  
  const selectedToken = tokens.find(t => t.address === selected)

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <div style={{ marginBottom: '12px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
        <label style={{ fontSize: '11px', fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase' }}>
          {label}
        </label>
        {balance && (
          <span style={{ fontSize: '11px', color: 'var(--muted)' }}>
            Balance: {balance}
          </span>
        )}
      </div>
      
      <div ref={dropdownRef} style={{ position: 'relative' }}>
        <button
          onClick={() => setIsOpen(!isOpen)}
          style={{
            width: '100%',
            padding: '12px 14px',
            borderRadius: '12px',
            border: '1.5px solid var(--line)',
            background: 'var(--canvas)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            cursor: 'pointer',
            transition: 'all 0.2s',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            {selectedToken?.logoURI ? (
              <img 
                src={selectedToken.logoURI} 
                alt={selectedToken.symbol}
                style={{ width: '28px', height: '28px', borderRadius: '50%' }}
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = 'none';
                }}
              />
            ) : (
              <div style={{
                width: '28px',
                height: '28px',
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #667eea, #764ba2)',
                display: 'grid',
                placeItems: 'center',
                fontSize: '12px',
                fontWeight: 800,
                color: 'white',
              }}>
                {selectedToken?.symbol.charAt(0)}
              </div>
            )}
            <span style={{ fontSize: '15px', fontWeight: 700 }}>
              {selectedToken?.symbol || 'Select Token'}
            </span>
          </div>
          <ChevronDown 
            size={18} 
            color="var(--muted)"
            style={{ transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s' }}
          />
        </button>

        {isOpen && (
          <div style={{
            position: 'absolute',
            top: '100%',
            left: 0,
            right: 0,
            marginTop: '4px',
            background: 'var(--surface)',
            border: '1.5px solid var(--line)',
            borderRadius: '12px',
            boxShadow: '0 8px 16px rgba(0,0,0,0.15)',
            zIndex: 1000,
            maxHeight: '300px',
            overflowY: 'auto',
          }}>
            {tokens.map((token) => (
              <button
                key={token.address}
                onClick={() => {
                  onChange(token.address)
                  setIsOpen(false)
                }}
                style={{
                  width: '100%',
                  padding: '12px 14px',
                  border: 'none',
                  background: token.address === selected ? 'rgba(102, 126, 234, 0.1)' : 'transparent',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  cursor: 'pointer',
                  transition: 'background 0.2s',
                }}
                onMouseEnter={(e) => {
                  if (token.address !== selected) {
                    (e.target as HTMLElement).style.background = 'rgba(102, 126, 234, 0.05)'
                  }
                }}
                onMouseLeave={(e) => {
                  if (token.address !== selected) {
                    (e.target as HTMLElement).style.background = 'transparent'
                  }
                }}
              >
                {token.logoURI ? (
                  <img 
                    src={token.logoURI} 
                    alt={token.symbol}
                    style={{ width: '32px', height: '32px', borderRadius: '50%' }}
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none';
                    }}
                  />
                ) : (
                  <div style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, #667eea, #764ba2)',
                    display: 'grid',
                    placeItems: 'center',
                    fontSize: '14px',
                    fontWeight: 800,
                    color: 'white',
                  }}>
                    {token.symbol.charAt(0)}
                  </div>
                )}
                <div style={{ flex: 1, textAlign: 'left' }}>
                  <div style={{ fontSize: '14px', fontWeight: 700 }}>
                    {token.symbol}
                  </div>
                  {token.logoURI && (
                    <div style={{ fontSize: '11px', color: 'var(--muted)' }}>
                      {token.symbol} Token
                    </div>
                  )}
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
