'use client'

import { useState, useEffect } from 'react'
import PaymentTracker from '@/components/payment-tracker'
import { Play, RotateCcw } from 'lucide-react'

const STEPS = ['pending', 'detecting', 'verifying', 'paid']
const DELAYS = [0, 1200, 2200, 3200] // ms delays for each step

export default function TrackerDemoPage() {
  const [status, setStatus] = useState('pending')
  const [running, setRunning] = useState(false)
  const [done, setDone] = useState(false)

  function runDemo() {
    setStatus('pending')
    setDone(false)
    setRunning(true)

    STEPS.forEach((s, i) => {
      setTimeout(() => {
        setStatus(s)
        if (i === STEPS.length - 1) {
          setRunning(false)
          setDone(true)
        }
      }, DELAYS[i])
    })
  }

  function reset() {
    setStatus('pending')
    setRunning(false)
    setDone(false)
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: '#f8fafc',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '40px 20px',
      fontFamily: 'var(--font-sans, sans-serif)',
    }}>
      <div style={{ maxWidth: '420px', width: '100%' }}>

        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: '8px',
            background: '#c8ff70', color: '#1d5c3a',
            padding: '6px 14px', borderRadius: '20px',
            fontSize: '12px', fontWeight: 700, marginBottom: '16px',
          }}>
            ⬡ Arc Network — Live Demo
          </div>
          <h1 style={{ fontSize: '24px', fontWeight: 800, margin: '0 0 8px', letterSpacing: '-0.5px' }}>
            Payment Tracker Demo
          </h1>
          <p style={{ fontSize: '14px', color: '#64748b', margin: 0 }}>
            এই demo তে দেখো payment কীভাবে real-time এ track হয়
          </p>
        </div>

        {/* Tracker component */}
        <PaymentTracker
          paymentId="demo-payment-id"
          currentStatus={status}
        />

        {/* Status indicator */}
        <div style={{
          background: 'white',
          border: '1.5px solid #e2e8f0',
          borderRadius: '12px',
          padding: '16px 20px',
          marginBottom: '20px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}>
          <div>
            <div style={{ fontSize: '11px', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', marginBottom: '4px' }}>
              Current Status
            </div>
            <div style={{ fontSize: '15px', fontWeight: 800, color: '#0f172a' }}>
              {status === 'pending' && '⏳ Waiting for payment'}
              {status === 'detecting' && '🔍 Transaction detected'}
              {status === 'verifying' && '⬡ Verifying on Arc'}
              {status === 'paid' && '✅ Payment confirmed!'}
            </div>
          </div>
          <div style={{
            padding: '4px 12px',
            borderRadius: '20px',
            fontSize: '12px',
            fontWeight: 700,
            background:
              status === 'paid' ? '#dcfce7' :
              status === 'verifying' ? '#ede9fe' :
              status === 'detecting' ? '#dbeafe' : '#fef9c3',
            color:
              status === 'paid' ? '#16a34a' :
              status === 'verifying' ? '#7c3aed' :
              status === 'detecting' ? '#2563eb' : '#ca8a04',
          }}>
            {status}
          </div>
        </div>

        {/* Buttons */}
        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            onClick={runDemo}
            disabled={running}
            style={{
              flex: 1,
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
              padding: '12px 20px',
              background: running ? '#94a3b8' : '#16a34a',
              color: 'white',
              border: 'none',
              borderRadius: '10px',
              fontSize: '14px',
              fontWeight: 700,
              cursor: running ? 'not-allowed' : 'pointer',
              transition: 'all 0.2s',
            }}
          >
            <Play size={15} />
            {running ? 'Simulating...' : done ? 'Run Again' : 'Simulate Payment'}
          </button>

          <button
            onClick={reset}
            disabled={running}
            style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              padding: '12px 16px',
              background: 'white',
              color: '#64748b',
              border: '1.5px solid #e2e8f0',
              borderRadius: '10px',
              fontSize: '14px',
              cursor: running ? 'not-allowed' : 'pointer',
            }}
          >
            <RotateCcw size={15} />
          </button>
        </div>

        {/* Timeline explanation */}
        <div style={{
          marginTop: '24px',
          background: 'white',
          border: '1.5px solid #e2e8f0',
          borderRadius: '12px',
          padding: '16px 20px',
        }}>
          <div style={{ fontSize: '11px', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', marginBottom: '12px' }}>
            What happens step by step
          </div>
          {[
            { time: '0.0s', label: 'Payment created', desc: 'Link generate, waiting for USDC' },
            { time: '~0.3s', label: 'Tx detected', desc: 'Arc RPC node transaction খুঁজে পায়' },
            { time: '~0.8s', label: 'Verifying', desc: 'Amount ও contract verify হচ্ছে' },
            { time: '~1s', label: 'Confirmed ✓', desc: 'Deterministic finality — done!' },
          ].map((s, i) => (
            <div key={i} style={{
              display: 'flex', gap: '12px', alignItems: 'flex-start',
              paddingBottom: i < 3 ? '10px' : 0,
              borderBottom: i < 3 ? '1px solid #f1f5f9' : 'none',
              marginBottom: i < 3 ? '10px' : 0,
            }}>
              <span style={{
                fontFamily: 'DM Mono, monospace',
                fontSize: '11px', fontWeight: 700,
                color: '#16a34a', minWidth: '40px',
              }}>
                {s.time}
              </span>
              <div>
                <div style={{ fontSize: '12px', fontWeight: 700, color: '#0f172a' }}>{s.label}</div>
                <div style={{ fontSize: '11px', color: '#64748b' }}>{s.desc}</div>
              </div>
            </div>
          ))}
        </div>

        <p style={{ textAlign: 'center', fontSize: '12px', color: '#94a3b8', marginTop: '20px' }}>
          Real payment এ যাও:{' '}
          <a href="/payments/new" style={{ color: '#16a34a', fontWeight: 700 }}>
            Create Payment →
          </a>
        </p>
      </div>
    </div>
  )
}
