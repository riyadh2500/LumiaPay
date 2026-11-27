'use client';

import { useState, useEffect } from 'react';
import { Save, CheckCircle, Wallet, RefreshCw, AlertCircle } from 'lucide-react';

interface MerchantProfile {
  business_name: string;
  wallet_address: string;
}

export default function SettingsForm() {
  const [businessName, setBusinessName] = useState('');
  const [walletAddress, setWalletAddress] = useState('');
  const [aptosAddress, setAptosAddress] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [walletLoading, setWalletLoading] = useState(false);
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

    const isDisconnected = localStorage.getItem('circle_wallet_disconnected') === 'true';
    if (!isDisconnected) loadCircleWallet();

    function onConnect() { loadCircleWallet(); }
    function onDisconnect() {
      setWalletAddress('');
      setAptosAddress('');
      fetch('/api/merchant', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ business_name: businessName || 'My Store', wallet_address: '' }),
      }).catch(() => {});
    }

    window.addEventListener('circle_wallet_connected', onConnect);
    window.addEventListener('circle_wallet_disconnected', onDisconnect);
    return () => {
      window.removeEventListener('circle_wallet_connected', onConnect);
      window.removeEventListener('circle_wallet_disconnected', onDisconnect);
    };
  }, []);

  async function loadCircleWallet() {
    const isDisconnected = localStorage.getItem('circle_wallet_disconnected') === 'true';
    if (isDisconnected) return;

    setWalletLoading(true);
    try {
      const res = await fetch('/api/circle/wallet');
      const data = await res.json();
      if (data.wallet?.address) {
        setWalletAddress(data.wallet.address);
        const aptos = data.wallet.extraAddresses?.find(
          (e: { blockchain: string; address: string }) => e.blockchain === 'APTOS-TESTNET'
        );
        if (aptos) setAptosAddress(aptos.address);

        await fetch('/api/merchant', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            business_name: businessName || 'My Store',
            wallet_address: data.wallet.address,
          }),
        });
      }
    } catch {}
    finally { setWalletLoading(false); }
  }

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
          id="business_name"
          type="text"
          required
          maxLength={120}
          placeholder="Acme Store"
          value={businessName}
          onChange={e => setBusinessName(e.target.value)}
        />
        <span className="hint">Displayed on the checkout page so customers know who they're paying.</span>
      </div>

      {/* EVM Wallet Address */}
      <div className="field">
        <label htmlFor="wallet_address" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Wallet size={13} />
          EVM Wallet Address
          <button
            type="button"
            onClick={loadCircleWallet}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted)', padding: '0 4px', display: 'flex', alignItems: 'center' }}
            title="Refresh from Circle Wallet"
          >
            <RefreshCw size={12} style={{ animation: walletLoading ? 'spin 1s linear infinite' : 'none' }} />
          </button>
        </label>

        {walletAddress ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '12px 14px', background: 'var(--canvas)', borderRadius: '11px', border: '1.5px solid #bbf7d0' }}>
            <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#16a34a', flexShrink: 0 }} />
            <span style={{ fontFamily: 'DM Mono, monospace', fontSize: 13, color: 'var(--ink)', flex: 1, wordBreak: 'break-all' }}>
              {walletAddress}
            </span>
          </div>
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '12px 14px', background: 'var(--canvas)', borderRadius: '11px', border: '1.5px solid var(--line)', color: 'var(--muted)', fontSize: 13 }}>
            <AlertCircle size={14} />
            {walletLoading ? 'Loading Circle Wallet...' : 'No Circle Wallet connected. Connect from the top bar.'}
          </div>
        )}
        <span className="hint">Used for EVM chains (Ethereum, Arbitrum, Base, Optimism, Polygon, Avalanche, Arc, Monad).</span>
      </div>

      {/* Aptos Wallet Address */}
      <div className="field">
        <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Wallet size={13} />
          Aptos Wallet Address
        </label>

        {aptosAddress ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '12px 14px', background: 'var(--canvas)', borderRadius: '11px', border: '1.5px solid #bbf7d0' }}>
            <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#00D4AA', flexShrink: 0 }} />
            <span style={{ fontFamily: 'DM Mono, monospace', fontSize: 13, color: 'var(--ink)', flex: 1, wordBreak: 'break-all' }}>
              {aptosAddress}
            </span>
          </div>
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '12px 14px', background: 'var(--canvas)', borderRadius: '11px', border: '1.5px solid var(--line)', color: 'var(--muted)', fontSize: 13 }}>
            <AlertCircle size={14} />
            {walletLoading ? 'Loading...' : 'No Aptos wallet found. Create wallets from Portfolio page.'}
          </div>
        )}
        <span className="hint">Used for Aptos chain payments. Auto-filled from your Circle Wallet.</span>
      </div>

      {/* Save */}
      <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
        <button
          type="submit"
          className="button"
          disabled={loading || !walletAddress}
          style={{ minWidth: 160 }}
        >
          {loading ? 'Saving…' : <><Save size={14} /> Save business name</>}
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
