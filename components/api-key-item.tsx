'use client'

import { useState } from 'react'
import { Copy, Check, Key } from 'lucide-react'

interface ApiKeyItemProps {
  apiKey: any
}

export default function ApiKeyItem({ apiKey }: ApiKeyItemProps) {
  const [copied, setCopied] = useState(false)

  const displayKey = apiKey.key_prefix || 'Key not available'
  const isRevoked = !!apiKey.revoked_at
  const keyLabel = apiKey.key_type === 'publishable'
    ? 'Default Publishable Key'
    : apiKey.key_type === 'secret'
    ? 'Default Secret Key'
    : apiKey.name || 'API Key'

  const handleCopy = async () => {
    try {
      // Only prefix is stored — full key shown once at creation
      await navigator.clipboard.writeText(displayKey)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (error) {
      console.error('Failed to copy:', error)
    }
  }

  return (
    <div className="card" style={{ padding: '24px' }}>

      {/* Header row */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{
            width: '34px', height: '34px', borderRadius: '10px',
            background: 'var(--mint)', color: '#1d5c3a',
            display: 'grid', placeItems: 'center', flexShrink: 0,
          }}>
            <Key size={16} />
          </div>
          <div>
            <div style={{ fontSize: '14px', fontWeight: 800, color: 'var(--ink)' }}>
              {keyLabel}
            </div>
            <div style={{ fontSize: '11px', color: 'var(--muted)', marginTop: '1px', textTransform: 'capitalize' }}>
              {apiKey.key_type || 'secret'} key · {apiKey.environment === 'live' ? '🚀 Live' : '🧪 Test'}
            </div>
          </div>
        </div>
        <span className={isRevoked ? 'dev-badge dev-badge-red' : 'dev-badge dev-badge-green'}>
          {isRevoked ? 'Revoked' : 'Active'}
        </span>
      </div>

      {/* Key display */}
      <div style={{ display: 'flex', gap: '10px', alignItems: 'center', marginBottom: '8px' }}>
        <div style={{
          flex: 1,
          fontFamily: 'DM Mono, monospace',
          fontSize: '13px',
          color: 'var(--ink)',
          padding: '11px 14px',
          background: 'var(--canvas)',
          borderRadius: '10px',
          border: '1px solid var(--line)',
          display: 'flex',
          alignItems: 'center',
          gap: '4px',
          overflowX: 'auto',
        }}>
          <span style={{ fontWeight: 600 }}>{displayKey}</span>
          <span style={{ color: 'var(--muted)', letterSpacing: '1px' }}>••••••••••••••••</span>
        </div>
        <button
          onClick={handleCopy}
          className="button secondary"
          style={{ padding: '10px 14px', flexShrink: 0, fontSize: '13px' }}
          title="Copy key prefix"
        >
          {copied ? <Check size={14} /> : <Copy size={14} />}
          {copied ? 'Copied!' : 'Copy prefix'}
        </button>
      </div>

      {/* Security note */}
      <div style={{
        fontSize: '12px',
        color: 'var(--muted)',
        margin: '0 0 16px',
        padding: '10px 14px',
        background: 'var(--canvas)',
        borderRadius: '8px',
        border: '1px solid var(--line)',
        lineHeight: 1.5,
      }}>
        🔒 <strong style={{ color: 'var(--ink)' }}>Full key not recoverable.</strong> For security, the complete API key
        was shown only once when created and is never stored. Only the prefix is saved.
        <br />
        If you need the full key, please <strong style={{ color: 'var(--ink)' }}>create a new application</strong> — a fresh key will be generated.
      </div>

      {/* Meta row */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
        gap: '16px',
        paddingTop: '16px',
        borderTop: '1px solid var(--line)',
      }}>
        <div>
          <div style={{ fontSize: '11px', color: 'var(--muted)', marginBottom: '4px', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.05em' }}>
            Type
          </div>
          <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--ink)', textTransform: 'capitalize' }}>
            {apiKey.key_type || '—'}
          </div>
        </div>
        <div>
          <div style={{ fontSize: '11px', color: 'var(--muted)', marginBottom: '4px', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.05em' }}>
            Created
          </div>
          <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--ink)' }}>
            {new Date(apiKey.created_at).toLocaleDateString()}
          </div>
        </div>
        {apiKey.last_used_at && (
          <div>
            <div style={{ fontSize: '11px', color: 'var(--muted)', marginBottom: '4px', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.05em' }}>
              Last Used
            </div>
            <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--ink)' }}>
              {new Date(apiKey.last_used_at).toLocaleDateString()}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
