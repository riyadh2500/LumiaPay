'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import Link from 'next/link';
import { QRCodeSVG } from 'qrcode.react';
import { buildPaymentUri } from '@/lib/payment-uri';
import { TokenSymbol } from '@/lib/tokens';
import { CheckCircle, Clock, ExternalLink, RefreshCw, PlusCircle } from 'lucide-react';
import { CHAINS } from '@/lib/chains/config';
import PaymentTracker from '@/components/payment-tracker';

interface Payment {
  id: string;
  label: string;
  amount: string;
  currency: string;
  wallet_address: string;
  status: string;
  expires_at: string;
  tx_hash?: string;
  metadata?: {
    multi_chain?: boolean;
    supported_chains?: string[];
    verified_chain?: string;
  };
}

interface CheckoutClientProps {
  payment: Payment;
  merchantName: string;
}

// One-click Add Arc Testnet to MetaMask / any EIP-1193 wallet
async function addArcToWallet() {
  const { ethereum } = window as any;
  if (!ethereum) {
    alert('No wallet detected. Please install MetaMask.');
    return;
  }
  try {
    await ethereum.request({
      method: 'wallet_addEthereumChain',
      params: [{
        chainId: '0x4cef52',          // 5042002 in hex
        chainName: 'Arc Testnet',
        nativeCurrency: { name: 'USDC', symbol: 'USDC', decimals: 18 },
        rpcUrls: ['https://rpc.testnet.arc.io'],
        blockExplorerUrls: ['https://explorer.testnet.arc.io'],
      }],
    });
  } catch (err: any) {
    console.error('Failed to add Arc network:', err);
  }
}

const POLL_INTERVAL_MS = 5000;

function useCountdown(expiresAt: string) {
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);

  useEffect(() => {
    function calc() {
      const normalised = expiresAt.includes('+') || expiresAt.endsWith('Z')
        ? expiresAt
        : expiresAt + 'Z';
      const diff = Math.max(0, Math.floor((new Date(normalised).getTime() - Date.now()) / 1000));
      setSecondsLeft(diff);
    }
    calc();
    const t = setInterval(calc, 1000);
    return () => clearInterval(t);
  }, [expiresAt]);

  if (secondsLeft === null) return { secondsLeft: null, formatted: '…' };
  const hh = String(Math.floor(secondsLeft / 3600)).padStart(2, '0');
  const mm = String(Math.floor((secondsLeft % 3600) / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');
  const formatted = secondsLeft >= 3600 ? `${hh}:${mm}:${ss}` : `${mm}:${ss}`;
  return { secondsLeft, formatted };
}

export default function CheckoutClient({ payment: initial, merchantName }: CheckoutClientProps) {
  const [status, setStatus] = useState(initial.status);
  const [txHash, setTxHash] = useState(initial.tx_hash ?? '');
  const [copied, setCopied] = useState(false);
  const [amountCopied, setAmountCopied] = useState(false);
  const { secondsLeft, formatted: countdown } = useCountdown(initial.expires_at);

  // Always Arc Testnet for EVM payments
  const currentChain = CHAINS['arc-testnet'];

  const isPending = status === 'pending' || status === 'detecting';

  const uri = buildPaymentUri({
    symbol: initial.currency as TokenSymbol,
    recipientAddress: initial.wallet_address,
    amount: initial.amount,
  });

  const poll = useCallback(async () => {
    if (status !== 'pending' && status !== 'detecting') return;
    try {
      const res = await fetch(`/api/payments/${initial.id}?action=verify`, { method: 'POST' });
      const data = await res.json();
      if (data.status && data.status !== 'pending' && data.status !== 'detecting') {
        setStatus(data.status);
        if (data.txHash) setTxHash(data.txHash);
      }
    } catch {
      // ignore
    }
  }, [status, initial.id]);

  useEffect(() => {
    if (!isPending) return;
    const t = setInterval(poll, POLL_INTERVAL_MS);
    return () => clearInterval(t);
  }, [isPending, poll]);

  const hasStartedRef = useRef(false);
  useEffect(() => {
    if (secondsLeft === null) return;
    if (secondsLeft > 0) hasStartedRef.current = true;
    if (hasStartedRef.current && secondsLeft === 0 && status === 'pending') {
      setStatus('expired');
    }
  }, [secondsLeft, status]);

  function copyAddress() {
    navigator.clipboard.writeText(initial.wallet_address);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function copyAmount() {
    navigator.clipboard.writeText(initial.amount);
    setAmountCopied(true);
    setTimeout(() => setAmountCopied(false), 2000);
  }

  const initials = merchantName.slice(0, 2).toUpperCase();

  return (
    <div className="checkout">
      {/* Merchant chip */}
      <div className="merchant-chip">
        <span className="merchant-avatar">{initials}</span>
        {merchantName}
      </div>

      {/* ── Paid result ── */}
      {status === 'paid' && (
        <div className="card pay-card" style={{ textAlign: 'center', padding: '40px 30px' }}>
          {/* Settlement tracker shown above success card */}
          <PaymentTracker
            paymentId={initial.id}
            currentStatus={status}
          />
          <div className="result-icon success">
            <CheckCircle size={28} />
          </div>
          <h2 className="heading" style={{ fontSize: 22, margin: '16px 0 6px' }}>Payment confirmed</h2>
          <p className="subheading">{initial.label}</p>
          {txHash && (
            <a
              href={`${currentChain.explorerTxUrl}${txHash}`}
              target="_blank"
              rel="noopener noreferrer"
              className="button secondary"
              style={{ marginTop: 20, fontSize: 12 }}
            >
              View on {currentChain.shortName}Scan <ExternalLink size={12} />
            </a>
          )}
        </div>
      )}

      {/* ── Expired/Failed result ── */}
      {(status === 'expired' || status === 'failed') && (
        <div className="card pay-card" style={{ textAlign: 'center', padding: '40px 30px' }}>
          <div className="result-icon expired">
            <Clock size={28} />
          </div>
          <h2 className="heading" style={{ fontSize: 22, margin: '16px 0 6px' }}>
            {status === 'expired' ? 'Payment expired' : 'Payment cancelled'}
          </h2>
          <p className="subheading">This payment link is no longer active.</p>
          <p style={{ fontSize: 13, color: 'var(--muted)', marginTop: 8 }}>
            Ask the merchant to generate a new payment link.
          </p>
        </div>
      )}

      {/* ── Pending checkout ── */}
      {isPending && (
        <>
          {/* Real-Time Payment Tracker */}
          <PaymentTracker 
            paymentId={initial.id}
            currentStatus={status}
            onStatusChange={(newStatus, hash) => {
              setStatus(newStatus)
              if (hash) setTxHash(hash)
            }}
          />

          <div className="card pay-card">
            {/* Amount header */}
            <div className="pay-card-top">
              <p className="pay-amount">
                {initial.amount} <span style={{ fontSize: 22 }}>{initial.currency}</span>
              </p>
              <p className="pay-item">{initial.label}</p>
            </div>

            {/* QR code */}
            <div className="qr-section">
              <div className="qr-wrap">
                <QRCodeSVG value={uri} size={200} />
              </div>
              <div className="pulse">
                <i />
                Waiting for payment
              </div>
              <p className="countdown">
                Expires in <b>{countdown}</b>
              </p>
            </div>

            {/* Exact amount copy */}
            <button className="exact-amount-box" onClick={copyAmount} type="button">
              <span>Exact amount to send</span>
              <b>
                {initial.amount} {initial.currency}
                {amountCopied && <span className="copied-badge">Copied!</span>}
              </b>
            </button>

            {/* Wallet address copy */}
            <button className="exact-amount-box" onClick={copyAddress} type="button">
              <span>Send to address</span>
              <b>
                {initial.wallet_address}
                {copied && <span className="copied-badge">Copied!</span>}
              </b>
            </button>

            {/* Network detail */}
            <div className="details">
              <div>
                <span>Network</span>
                <b style={{ display: 'flex', alignItems: 'center', gap: '5px', flexWrap: 'wrap' }}>
                  {[
                    { name: 'Arc Testnet', logo: '/chains/arc.webp',      usdc: true,  eurc: true  },
                    { name: 'Ethereum',    logo: '/chains/ethereum.png',  usdc: true,  eurc: true  },
                    { name: 'Arbitrum',    logo: '/chains/arbitrum.png',  usdc: true,  eurc: false },
                    { name: 'Base',        logo: '/chains/base.png',      usdc: true,  eurc: true  },
                    { name: 'Optimism',    logo: '/chains/optimism.png',  usdc: true,  eurc: false },
                    { name: 'Polygon',     logo: '/chains/polygon.png',   usdc: true,  eurc: false },
                    { name: 'Avalanche',   logo: '/chains/avalanche.png', usdc: true,  eurc: true  },
                    { name: 'Monad',       logo: '/chains/monad.png',     usdc: true,  eurc: false },
                    { name: 'Aptos',       logo: '/chains/aptos.png',     usdc: true,  eurc: false },
                  ]
                  .filter(chain => initial.currency === 'EURC' ? chain.eurc : chain.usdc)
                  .map((chain) => (
                    <img
                      key={chain.name}
                      src={chain.logo}
                      alt={chain.name}
                      title={chain.name}
                      style={{
                        width: '22px',
                        height: '22px',
                        borderRadius: '50%',
                        objectFit: 'cover',
                        opacity: 1,
                        border: chain.name === 'Arc Testnet'
                          ? '2px solid var(--accent, #c8ff70)'
                          : '1.5px solid #e5e7eb',
                      }}
                    />
                  ))}
                </b>
              </div>
              <div>
                <span>Token</span>
                <b>{initial.currency}</b>
              </div>
              <div>
                <span>Payment ID</span>
                <b style={{ fontFamily: 'DM Mono', fontWeight: 400, fontSize: 11 }}>
                  {initial.id.slice(0, 12)}…
                </b>
              </div>
            </div>

            {/* How to pay */}
            <div className="how-to-pay">
              <h5>How to pay</h5>

              <button
                onClick={addArcToWallet}
                type="button"
                style={{
                  display: 'flex', alignItems: 'center', gap: '8px',
                  width: '100%', padding: '10px 14px', marginBottom: '14px',
                  background: '#c8ff7020', border: '1.5px solid #c8ff70',
                  borderRadius: '10px', cursor: 'pointer',
                  fontSize: '13px', fontWeight: 700, color: '#1d5c3a',
                }}
              >
                <PlusCircle size={15} />
                Add Arc Testnet to MetaMask (one click)
              </button>
              <ol>
                <li><span>1</span>Open your wallet (MetaMask, Rabby, Rainbow, etc.)</li>
                <li><span>2</span>Scan the QR code or paste the wallet address above.</li>
                <li><span>3</span>Send exactly <strong>{initial.amount} {initial.currency}</strong>.</li>
                <li><span>4</span>This page updates automatically once the transaction confirms.</li>
              </ol>
            </div>
          </div>

          <p className="checkout-footer-note">
            <RefreshCw size={12} />
            Checking for payment every 5 seconds
          </p>
        </>
      )}

      {/* Back link */}
      <p style={{ marginTop: 24, textAlign: 'center' }}>
        <Link href="/dashboard" style={{ fontSize: 12, color: 'var(--muted)' }}>
          ← Back to dashboard
        </Link>
      </p>
    </div>
  );
}
