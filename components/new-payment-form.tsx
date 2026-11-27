'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { TOKEN_LIST } from '@/lib/tokens';
import { Plus } from 'lucide-react';

type WalletType = 'evm' | 'aptos';

export default function NewPaymentForm() {
  const router = useRouter();
  const [label, setLabel] = useState('');
  const [amount, setAmount] = useState('');
  const [currency, setCurrency] = useState('USDC');
  const [walletType, setWalletType] = useState<WalletType>('evm');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [aptosAddress, setAptosAddress] = useState('');
  const [evmAddress, setEvmAddress] = useState('');

  // Load wallet addresses on mount
  useEffect(() => {
    fetch('/api/circle/wallet')
      .then(r => r.json())
      .then(data => {
        if (data.wallet?.address) setEvmAddress(data.wallet.address);
        const aptos = data.wallet?.extraAddresses?.find(
          (e: { blockchain: string; address: string }) => e.blockchain === 'APTOS-TESTNET'
        );
        if (aptos) setAptosAddress(aptos.address);
      })
      .catch(() => {});
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/payments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ label, amount, currency, wallet_type: walletType }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? 'Something went wrong.');
        setLoading(false);
        return;
      }

      router.push(`/pay/${data.id}`);
    } catch {
      setError('Network error. Please try again.');
      setLoading(false);
    }
  }

  const activeAddress = walletType === 'aptos' ? aptosAddress : evmAddress;

  return (
    <form className="card form-card" onSubmit={handleSubmit}>
      {error && <div className="alert">{error}</div>}

      {/* Wallet Type Toggle */}
      <div className="field">
        <label>Receive payment to</label>
        <div style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
          <button
            type="button"
            onClick={() => setWalletType('evm')}
            style={{
              flex: 1,
              padding: '10px 16px',
              borderRadius: '10px',
              border: `2px solid ${walletType === 'evm' ? '#c8ff70' : 'var(--line)'}`,
              background: walletType === 'evm' ? '#f0fff0' : 'var(--canvas)',
              color: walletType === 'evm' ? '#1d5c3a' : 'var(--muted)',
              fontWeight: 700,
              fontSize: '13px',
              cursor: 'pointer',
              transition: 'all 0.15s',
            }}
          >
            ⬡ EVM Wallet
            <div style={{ fontSize: '11px', fontWeight: 500, marginTop: '2px', opacity: 0.7 }}>
              Ethereum, Arbitrum, Base…
            </div>
          </button>
          <button
            type="button"
            onClick={() => { setWalletType('aptos'); if (currency === 'EURC') setCurrency('USDC') }}
            style={{
              flex: 1,
              padding: '10px 16px',
              borderRadius: '10px',
              border: `2px solid ${walletType === 'aptos' ? '#00D4AA' : 'var(--line)'}`,
              background: walletType === 'aptos' ? '#f0fffc' : 'var(--canvas)',
              color: walletType === 'aptos' ? '#00796b' : 'var(--muted)',
              fontWeight: 700,
              fontSize: '13px',
              cursor: 'pointer',
              transition: 'all 0.15s',
            }}
          >
            ◈ Aptos Wallet
            <div style={{ fontSize: '11px', fontWeight: 500, marginTop: '2px', opacity: 0.7 }}>
              Aptos chain only
            </div>
          </button>
        </div>

        {/* Show selected wallet address */}
        {activeAddress ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '9px 12px', background: 'var(--canvas)', borderRadius: '9px', border: '1.5px solid var(--line)' }}>
            <div style={{ width: '7px', height: '7px', borderRadius: '50%', background: walletType === 'aptos' ? '#00D4AA' : '#16a34a', flexShrink: 0 }} />
            <span style={{ fontFamily: 'DM Mono, monospace', fontSize: '12px', color: 'var(--muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {activeAddress}
            </span>
          </div>
        ) : (
          <div style={{ padding: '9px 12px', background: '#ffe7e8', borderRadius: '9px', fontSize: '12px', color: 'var(--danger)' }}>
            {walletType === 'aptos' ? 'No Aptos wallet found. Create from Portfolio page.' : 'No EVM wallet connected. Connect from top bar.'}
          </div>
        )}
      </div>

      <div className="field-grid">
        <div className="field" style={{ gridColumn: '1 / -1' }}>
          <label htmlFor="label">Payment label</label>
          <input
            id="label"
            type="text"
            required
            maxLength={200}
            placeholder="e.g. Invoice #1042 or Order #8821"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
          />
          <span className="hint">Shown to your customer on the checkout page.</span>
        </div>

        <div className="field">
          <label htmlFor="amount">Amount</label>
          <input
            id="amount"
            type="text"
            inputMode="decimal"
            required
            pattern="^\d+(\.\d+)?$"
            placeholder="0.00"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
        </div>

        <div className="field">
          <label htmlFor="currency">Token</label>
          <select
            id="currency"
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
          >
            {TOKEN_LIST
              .filter(t => walletType === 'aptos' ? t.symbol === 'USDC' : true)
              .map((t) => (
                <option key={t.symbol} value={t.symbol}>
                  {t.symbol} — {t.name}
                </option>
              ))}
          </select>
          {walletType === 'evm' && currency === 'EURC' && (
            <div style={{ marginTop: '8px', padding: '10px 12px', background: '#fffbeb', border: '1.5px solid #fde68a', borderRadius: '9px', fontSize: '12px', color: '#92400e', lineHeight: 1.6 }}>
              ⚠️ EURC is <strong>not supported</strong> on: Arbitrum, Optimism, Polygon, Monad, Aptos.<br />
              EURC only works on: <strong>Arc, Ethereum, Base, Avalanche</strong>.
            </div>
          )}
        </div>
      </div>

      <div className="hint" style={{ marginBottom: 20 }}>
        Payment links expire after <strong>15 minutes</strong>. The exact token
        amount is locked in at creation time.
      </div>

      <button
        type="submit"
        className="button lime"
        disabled={loading || !activeAddress}
        style={{ minWidth: 180 }}
      >
        {loading ? 'Creating…' : <><Plus size={15} /> Create payment link</>}
      </button>
    </form>
  );
}
