'use client'

import { useState, useEffect } from 'react'
import { CheckCircle, Clock, Loader2, Zap } from 'lucide-react'

interface PaymentTrackerProps {
  paymentId: string
  currentStatus: string
  chainName?: string
  chainLogo?: string
  onStatusChange?: (status: string, txHash?: string) => void
}

interface StatusStep {
  key: string
  label: string
  timestamp?: number
  completed: boolean
}

export default function PaymentTracker({ paymentId, currentStatus, chainName = 'Arc', chainLogo = '⬡', onStatusChange }: PaymentTrackerProps) {
  const [steps, setSteps] = useState<StatusStep[]>([
    { key: 'created', label: 'Payment created', completed: true, timestamp: Date.now() },
    { key: 'detecting', label: 'Detecting transaction', completed: false },
    { key: 'verifying', label: `Verifying on ${chainName}`, completed: false },
    { key: 'paid', label: 'Payment confirmed', completed: false },
  ])
  const [startTime] = useState(Date.now())
  const [settlementTime, setSettlementTime] = useState<number | null>(null)
  const [isTracking, setIsTracking] = useState(true)
  const [currentTime, setCurrentTime] = useState(Date.now())

  // Update current time every 100ms for smooth timer
  useEffect(() => {
    if (!isTracking) return
    const interval = setInterval(() => {
      setCurrentTime(Date.now())
    }, 100)
    return () => clearInterval(interval)
  }, [isTracking])

  useEffect(() => {
    // Update steps based on current status
    const statusMap: Record<string, number> = {
      'pending': 0,
      'detecting': 1,
      'verifying': 2,
      'paid': 3,
    }

    const currentStepIndex = statusMap[currentStatus] ?? 0
    const now = Date.now()

    setSteps(prev => prev.map((step, idx) => {
      if (idx < currentStepIndex) {
        return { ...step, completed: true, timestamp: step.timestamp || now }
      } else if (idx === currentStepIndex) {
        return { ...step, completed: false, timestamp: step.timestamp || now }
      }
      return step
    }))

    if (currentStatus === 'paid') {
      const elapsed = (now - startTime) / 1000
      setSettlementTime(elapsed)
      setIsTracking(false)
      
      setSteps(prev => prev.map(step => ({
        ...step,
        completed: true,
        timestamp: step.timestamp || now
      })))
    }
  }, [currentStatus, startTime])

  const getElapsedTime = (timestamp?: number) => {
    if (!timestamp) return '0.0s'
    const elapsed = (currentTime - timestamp) / 1000
    return elapsed > 0 ? `${elapsed.toFixed(1)}s` : '0.0s'
  }

  if (currentStatus === 'expired' || currentStatus === 'failed') {
    return null
  }

  return (
    <div style={{
      background: 'linear-gradient(135deg, #f0fdf4 0%, #dbeafe 100%)',
      border: '1.5px solid #bbf7d0',
      borderRadius: '14px',
      padding: '20px 24px',
      marginBottom: '20px',
    }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '18px' }}>
        <div style={{
          width: '32px',
          height: '32px',
          borderRadius: '10px',
          background: '#c8ff70',
          color: '#1d5c3a',
          display: 'grid',
          placeItems: 'center',
          fontSize: '18px'
        }}>
          {chainLogo}
        </div>
        <div>
          <div style={{ fontSize: '13px', fontWeight: 800, color: '#1d5c3a', letterSpacing: '-0.3px' }}>
            {chainName} Network Payment
          </div>
          <div style={{ fontSize: '11px', color: '#15803d', fontWeight: 500 }}>
            {isTracking ? 'Processing in real-time...' : 'Settlement complete'}
          </div>
        </div>
      </div>

      {/* Timeline */}
      <div style={{ position: 'relative', paddingLeft: '12px' }}>
        {steps.map((step, idx) => {
          const isActive = !step.completed && currentStatus !== 'paid'
          const isLast = idx === steps.length - 1

          return (
            <div key={step.key} style={{ position: 'relative', paddingBottom: isLast ? 0 : '16px' }}>
              {/* Connector line */}
              {!isLast && (
                <div style={{
                  position: 'absolute',
                  left: '7px',
                  top: '20px',
                  width: '2px',
                  height: 'calc(100% - 4px)',
                  background: step.completed ? '#16a34a' : '#d1d5db',
                  transition: 'background 0.3s ease',
                }} />
              )}

              {/* Step content */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', position: 'relative' }}>
                {/* Icon */}
                <div style={{
                  width: '16px',
                  height: '16px',
                  borderRadius: '50%',
                  background: step.completed ? '#16a34a' : isActive ? '#3b82f6' : '#e5e7eb',
                  border: '2px solid',
                  borderColor: step.completed ? '#16a34a' : isActive ? '#3b82f6' : '#d1d5db',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  transition: 'all 0.3s ease',
                }}>
                  {step.completed ? (
                    <CheckCircle size={10} color="white" strokeWidth={3} />
                  ) : isActive ? (
                    <div style={{
                      width: '6px',
                      height: '6px',
                      borderRadius: '50%',
                      background: 'white',
                      animation: 'pulse 1.5s ease-in-out infinite',
                    }} />
                  ) : null}
                </div>

                {/* Label */}
                <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{
                    fontSize: '13px',
                    fontWeight: step.completed ? 700 : 600,
                    color: step.completed ? '#15803d' : isActive ? '#1e40af' : '#6b7280',
                    transition: 'all 0.3s ease',
                  }}>
                    {step.label}
                  </span>

                  {/* Timestamp */}
                  {step.timestamp && (
                    <span style={{
                      fontSize: '11px',
                      fontFamily: 'DM Mono, monospace',
                      color: '#16a34a',
                      fontWeight: 700,
                    }}>
                      {getElapsedTime(step.timestamp)}
                    </span>
                  )}

                  {/* Loading spinner */}
                  {isActive && (
                    <Loader2 size={14} color="#3b82f6" style={{ animation: 'spin 1s linear infinite' }} />
                  )}
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Settlement time badge */}
      {settlementTime !== null && (
        <div style={{
          marginTop: '18px',
          padding: '12px 16px',
          background: 'linear-gradient(135deg, #16a34a 0%, #15803d 100%)',
          borderRadius: '10px',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          animation: 'fadeInUp 0.5s ease-out',
        }}>
          <Zap size={18} color="white" fill="white" />
          <div>
            <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.9)', fontWeight: 600 }}>
              Settled in {settlementTime.toFixed(1)} seconds
            </div>
            <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.7)' }}>
              Sub-second finality on Arc Network
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  )
}
