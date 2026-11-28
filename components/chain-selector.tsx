'use client'

import { ChevronDown } from 'lucide-react'
import { useState, useRef, useEffect } from 'react'

interface Chain {
  id: number
  name: string
  shortName: string
  logo: string
}

interface ChainSelectorProps {
  chains: Chain[]
  selected: number
  onChange: (chainId: number) => void
}

export default function ChainSelector({ chains, selected, onChange }: ChainSelectorProps) {
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)
  
  const selectedChain = chains.find(c => c.id === selected)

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
    <div style={{ marginBottom: '16px' }}>
      <label style={{ fontSize: '11px', fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', marginBottom: '6px', display: 'block' }}>
        Network
      </label>
      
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
            {selectedChain?.logo && (
              <img 
                src={selectedChain.logo} 
                alt={selectedChain.name}
                style={{ width: '24px', height: '24px', borderRadius: '50%' }}
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = 'none';
                }}
              />
            )}
            <span style={{ fontSize: '15px', fontWeight: 700 }}>
              {selectedChain?.name || 'Select Chain'}
            </span>
            <span style={{ 
              fontSize: '10px', 
              fontWeight: 700, 
              padding: '2px 6px', 
              borderRadius: '4px',
              background: 'rgba(102, 126, 234, 0.1)',
              color: '#667eea',
            }}>
              TESTNET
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
          }}>
            {chains.map((chain) => (
              <button
                key={chain.id}
                onClick={() => {
                  onChange(chain.id)
                  setIsOpen(false)
                }}
                style={{
                  width: '100%',
                  padding: '12px 14px',
                  border: 'none',
                  background: chain.id === selected ? 'rgba(102, 126, 234, 0.1)' : 'transparent',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  cursor: 'pointer',
                  transition: 'background 0.2s',
                  borderRadius: chain.id === chains[0].id ? '12px 12px 0 0' : chain.id === chains[chains.length - 1].id ? '0 0 12px 12px' : '0',
                }}
                onMouseEnter={(e) => {
                  if (chain.id !== selected) {
                    (e.target as HTMLElement).style.background = 'rgba(102, 126, 234, 0.05)'
                  }
                }}
                onMouseLeave={(e) => {
                  if (chain.id !== selected) {
                    (e.target as HTMLElement).style.background = 'transparent'
                  }
                }}
              >
                {chain.logo && (
                  <img 
                    src={chain.logo} 
                    alt={chain.name}
                    style={{ width: '28px', height: '28px', borderRadius: '50%' }}
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none';
                    }}
                  />
                )}
                <div style={{ flex: 1, textAlign: 'left' }}>
                  <div style={{ fontSize: '14px', fontWeight: 700 }}>
                    {chain.name}
                  </div>
                  <div style={{ fontSize: '11px', color: 'var(--muted)' }}>
                    {chain.shortName} Testnet
                  </div>
                </div>
                {chain.id === selected && (
                  <div style={{
                    width: '8px',
                    height: '8px',
                    borderRadius: '50%',
                    background: '#667eea',
                  }} />
                )}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
