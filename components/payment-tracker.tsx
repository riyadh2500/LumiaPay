"use client"

import { useState, useEffect, useRef } from "react"
import { CheckCircle, Loader2, Zap } from "lucide-react"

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
  startedAt?: number   // when this step started
  completedAt?: number // when this step completed
  completed: boolean
}

const STATUS_TO_STEP: Record<string, number> = {
  pending:   0,
  detecting: 1,
  verifying: 2,
  paid:      3,
}

export default function PaymentTracker({
  paymentId,
  currentStatus,
  chainName = "Arc",
  chainLogo = "⬡",
  onStatusChange,
}: PaymentTrackerProps) {
  const mountTime = useRef(Date.now())
  const [now, setNow] = useState(Date.now())
  const [settlementTime, setSettlementTime] = useState<number | null>(null)

  const [steps, setSteps] = useState<StatusStep[]>([
    { key: "created",   label: "Payment created",        completed: true,  startedAt: Date.now(), completedAt: Date.now() },
    { key: "detecting", label: "Detecting transaction",  completed: false },
    { key: "verifying", label: `Verifying on ${chainName}`, completed: false },
    { key: "paid",      label: "Payment confirmed",      completed: false },
  ])

  // Live timer — ticks every 100ms while not done
  useEffect(() => {
    if (currentStatus === "paid") return
    const id = setInterval(() => setNow(Date.now()), 100)
    return () => clearInterval(id)
  }, [currentStatus])

  // Update steps whenever status changes
  useEffect(() => {
    const stepIdx = STATUS_TO_STEP[currentStatus] ?? 0
    const ts = Date.now()

    setSteps(prev => prev.map((step, idx) => {
      if (idx < stepIdx) {
        // already completed steps — preserve their timestamps
        return {
          ...step,
          completed: true,
          startedAt:   step.startedAt   ?? ts,
          completedAt: step.completedAt ?? ts,
        }
      }
      if (idx === stepIdx) {
        // currently active step
        return {
          ...step,
          completed: currentStatus === "paid",
          startedAt:   step.startedAt ?? ts,
          completedAt: currentStatus === "paid" ? ts : undefined,
        }
      }
      return step
    }))

    if (currentStatus === "paid") {
      setSettlementTime((Date.now() - mountTime.current) / 1000)
    }
  }, [currentStatus])

  // Format duration
  function fmt(ms: number) {
    const s = ms / 1000
    if (s < 60) return `${s.toFixed(1)}s`
    return `${Math.floor(s / 60)}m ${(s % 60).toFixed(0)}s`
  }

  function getStepTime(step: StatusStep, idx: number): string | null {
    if (!step.startedAt) return null
    const stepIdx = STATUS_TO_STEP[currentStatus] ?? 0

    if (step.completedAt) {
      // Show how long this step took
      return fmt(step.completedAt - step.startedAt)
    }
    if (idx === stepIdx && step.startedAt) {
      // Show live elapsed time for the current step
      return fmt(now - step.startedAt)
    }
    return null
  }

  if (currentStatus === "expired" || currentStatus === "failed") return null

  return (
    <div style={{
      background: "linear-gradient(135deg, #f0fdf4 0%, #dbeafe 100%)",
      border: "1.5px solid #bbf7d0",
      borderRadius: "14px",
      padding: "20px 24px",
      marginBottom: "20px",
    }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "18px" }}>
        <div style={{
          width: "32px", height: "32px", borderRadius: "10px",
          background: "#c8ff70", color: "#1d5c3a",
          display: "grid", placeItems: "center", fontSize: "18px",
        }}>
          {chainLogo}
        </div>
        <div>
          <div style={{ fontSize: "13px", fontWeight: 800, color: "#1d5c3a" }}>
            {chainName} Network Payment
          </div>
          <div style={{ fontSize: "11px", color: "#15803d", fontWeight: 500 }}>
            {currentStatus === "paid" ? "Settlement complete" : "Processing in real-time..."}
          </div>
        </div>
      </div>

      {/* Timeline */}
      <div style={{ position: "relative", paddingLeft: "12px" }}>
        {steps.map((step, idx) => {
          const stepIdx = STATUS_TO_STEP[currentStatus] ?? 0
          const isActive = idx === stepIdx && currentStatus !== "paid"
          const isLast = idx === steps.length - 1
          const timeLabel = getStepTime(step, idx)

          return (
            <div key={step.key} style={{ position: "relative", paddingBottom: isLast ? 0 : "16px" }}>
              {/* Connector line */}
              {!isLast && (
                <div style={{
                  position: "absolute", left: "7px", top: "20px",
                  width: "2px", height: "calc(100% - 4px)",
                  background: step.completed ? "#16a34a" : "#d1d5db",
                  transition: "background 0.3s ease",
                }} />
              )}

              <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                {/* Circle */}
                <div style={{
                  width: "16px", height: "16px", borderRadius: "50%", flexShrink: 0,
                  background: step.completed ? "#16a34a" : isActive ? "#3b82f6" : "#e5e7eb",
                  border: "2px solid",
                  borderColor: step.completed ? "#16a34a" : isActive ? "#3b82f6" : "#d1d5db",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  transition: "all 0.3s ease",
                }}>
                  {step.completed ? (
                    <CheckCircle size={10} color="white" strokeWidth={3} />
                  ) : isActive ? (
                    <div style={{
                      width: "6px", height: "6px", borderRadius: "50%",
                      background: "white", animation: "pulse 1.5s ease-in-out infinite",
                    }} />
                  ) : null}
                </div>

                {/* Label + time */}
                <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <span style={{
                    fontSize: "13px",
                    fontWeight: step.completed ? 700 : 600,
                    color: step.completed ? "#15803d" : isActive ? "#1e40af" : "#6b7280",
                    transition: "color 0.3s ease",
                  }}>
                    {step.label}
                  </span>

                  <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                    {timeLabel && (
                      <span style={{
                        fontSize: "11px", fontFamily: "DM Mono, monospace",
                        color: step.completed ? "#16a34a" : "#3b82f6",
                        fontWeight: 700, minWidth: "40px", textAlign: "right",
                      }}>
                        {timeLabel}
                      </span>
                    )}
                    {isActive && (
                      <Loader2 size={13} color="#3b82f6"
                        style={{ animation: "spin 1s linear infinite" }} />
                    )}
                  </div>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Settlement badge */}
      {settlementTime !== null && (
        <div style={{
          marginTop: "18px", padding: "12px 16px",
          background: "linear-gradient(135deg, #16a34a 0%, #15803d 100%)",
          borderRadius: "10px", display: "flex", alignItems: "center", gap: "10px",
        }}>
          <Zap size={18} color="white" fill="white" />
          <div>
            <div style={{ fontSize: "12px", color: "rgba(255,255,255,0.9)", fontWeight: 600 }}>
              Settled in {settlementTime.toFixed(1)} seconds
            </div>
            <div style={{ fontSize: "11px", color: "rgba(255,255,255,0.7)" }}>
              {chainName} Network
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.5} }
        @keyframes spin  { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
      `}</style>
    </div>
  )
}
