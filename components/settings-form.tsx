'use client';

import { useState, useEffect } from 'react';
import { Save, CheckCircle, Wallet } from 'lucide-react';

interface MerchantProfile {
  business_name: string;
  wallet_address: string;
}

export default function SettingsForm() {
  const [businessName, setBusinessName] = useState('');
  const [walletAddress, setWalletAddress] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch('/api/merchant')
      .then(r => r.json())
      .then((data: MerchantProfile | null) => {
        if (data) {
          setBusinessName(data.business_name ?? '');
          setWalletAddress(data.wallet_address ?? '');
        }
      })
      .catch(() => {})
      .finally(() => setFetching(false));
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSaved(false);
    setLoading(true);
    try {
      const res = await fetch('/api/merchant', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ business_name: businessName, wallet_address: walletAddress }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? 'Failed to save settings.');
      } else {
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
      }
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  if (fetching) {
    return <div className="card settings-card" style={{ color: 'var(--muted)', fontSize: 14 }}>Loading profile…</div>;
  }

  return (
    <form className="card settings-card" onSubmit={handleSubmit}>
      {error && <div className="alert">{error}</div>}
      {saved && (
        <div className="alert success" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <CheckCircle size={15} /> Settings saved successfully.
        </div>
      )}

      {/* Business Name */}
      <div className="field">
        <label htmlFor="business_name">Business name</label>
        <input
          id="business_name" type="text" required maxLength={120}
          placeholder="Acme Store"
          value={businessName} onChange={e => setBusinessName(e.target.value)}
        />
        <span className="hint">Displayed on the checkout page so customers know who they're paying.</span>
      </div>

      {/* EVM Wallet Address */}
      <div className="field">
        <label htmlFor="wallet_address" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Wallet size={13} />
          Payment Wallet Address
        </label>

        <input
          id="wallet_address"
          type="text"
          placeholder="0x742d35Cc6634C0532925a3b844..."
          value={walletAddress}
          onChange={e => setWalletAddress(e.target.value)}
          pattern="^0x[a-fA-F0-9]{40}$"
          title="Enter a valid Ethereum address (0x...)"
        />
        
        <span className="hint">Your wallet address where customers will send payments. Used for all EVM chains: Arc, Ethereum, Arbitrum, Base, Optimism, Polygon, Avalanche, Monad.</span>
      </div>

      {/* Save */}
      <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
        <button type="submit" className="button" disabled={loading} style={{ minWidth: 160 }}>
          {loading ? 'Saving…' : <><Save size={14} /> Save settings</>}
        </button>
        {walletAddress && (
          <span className="wallet-chip">
            <span className="dot" />
            <b>{walletAddress.slice(0, 6)}…{walletAddress.slice(-4)}</b>
          </span>
        )}
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
    </form>
  );
}
