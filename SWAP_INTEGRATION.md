# Cross-Chain Swap Integration Guide

## 🎯 Overview
LumiaPay Swap feature allows users to swap USDC/EURC across multiple testnets using Circle's CCTP (Cross-Chain Transfer Protocol). This feature uses **external EVM wallets** (MetaMask, Trust Wallet, etc.) while the main payment features use Circle SDK wallets.

## 📋 Current Status
✅ **Phase 1: UI & Wallet Integration** (COMPLETED)
- RainbowKit + Wagmi integration for external wallets
- Multi-chain support (6 testnets)
- Balance display
- Chain switching
- Swap preview with estimates

⏳ **Phase 2: CCTP Integration** (COMING SOON)
- Actual swap transactions
- Transaction tracking
- Status updates

## 🔧 Architecture

### Wallet Separation
```
Main Features (Dashboard, Payments, Settings)
└── Circle SDK Wallets (User-Controlled Wallets)

Swap Feature (/swap page)
└── External EVM Wallets (MetaMask, Trust Wallet, Rainbow, etc.)
```

### Tech Stack
- **Wallet Connection**: RainbowKit v2.2.1
- **React Hooks**: Wagmi v2.12.17
- **State Management**: @tanstack/react-query
- **Blockchain**: Viem v2.x

## 🌐 Supported Networks

| Network | Chain ID | USDC Address |
|---------|----------|--------------|
| Ethereum Sepolia | 11155111 | `0x1c7D4B196Cb0C7B01d743Fbc6116a902379C7238` |
| Arbitrum Sepolia | 421614 | `0x75faf114eafb1BDbe2F0316DF893fd58CE46AA4d` |
| Base Sepolia | 84532 | `0x036CbD53842c5426634e7929541eC2318f3dCF7e` |
| Optimism Sepolia | 11155420 | `0x5fd84259d66Cd46123540766Be93DFE6D43130D7` |
| Avalanche Fuji | 43113 | `0x5425890298aed601595a70AB815c96711a31Bc65` |
| Polygon Amoy | 80002 | `0x41e94eb019c0762f9bfcf9fb1e58725bfb0e7582` |

## 🎨 Components

### 1. `components/cctp-swap.tsx`
Main swap interface component with:
- Wallet connection UI
- Chain selection dropdowns
- Amount input with MAX button
- Balance display
- Swap preview (estimates)
- Faucet links
- How CCTP Works info

### 2. `components/swap-wallet-provider.tsx`
Provides wallet context for the swap page:
- Wraps RainbowKit + Wagmi providers
- Manages QueryClient
- Isolated to /swap route only

### 3. `lib/wagmi-config.ts`
Wagmi configuration:
- Chain definitions
- RainbowKit setup
- WalletConnect project ID
- SSR support

## 🔑 Environment Variables

```env
# WalletConnect Project ID (get from https://cloud.walletconnect.com/)
NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=your_project_id_here
```

## 🚀 Next Steps: CCTP Integration

### Step 1: Install Circle CCTP SDK
```bash
npm install @circle-fin/cctp-sdk
```

### Step 2: Implement Swap Transaction
Create `lib/cctp-swap.ts`:
```typescript
import { prepareSendMessage } from '@circle-fin/cctp-sdk'
import { useWriteContract, useWaitForTransaction } from 'wagmi'

export async function executeSwap({
  amount,
  fromChainId,
  toChainId,
  recipientAddress,
  usdcAddress,
}) {
  // 1. Approve USDC
  // 2. Burn USDC on source chain
  // 3. Get attestation from Circle
  // 4. Mint on destination chain
}
```

### Step 3: Add Transaction Tracking
Create a table in Supabase:
```sql
CREATE TABLE swap_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id),
  from_chain_id INT NOT NULL,
  to_chain_id INT NOT NULL,
  amount TEXT NOT NULL,
  status TEXT NOT NULL, -- 'pending', 'attesting', 'minting', 'completed', 'failed'
  burn_tx_hash TEXT,
  mint_tx_hash TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

### Step 4: Circle Attestation API
```typescript
// Poll Circle's attestation service
const attestationAPI = `https://iris-api-testnet.circle.com/attestations/${messageHash}`

const response = await fetch(attestationAPI)
const { status, attestation } = await response.json()
```

## 💰 Getting Testnet Tokens

### USDC Faucet
- **Circle Faucet**: https://faucet.circle.com/
- Provides USDC for all supported testnets

### Gas Token Faucets
- **Ethereum Sepolia**: https://sepoliafaucet.com/
- **Arbitrum Sepolia**: https://faucet.quicknode.com/arbitrum/sepolia
- **Base Sepolia**: https://faucet.quicknode.com/base/sepolia
- **Optimism Sepolia**: https://faucet.quicknode.com/optimism/sepolia
- **Avalanche Fuji**: https://faucet.avax.network/
- **Polygon Amoy**: https://faucet.polygon.technology/

## 🔍 Testing

### Manual Testing Steps
1. Go to http://localhost:3000/swap
2. Connect MetaMask or any EVM wallet
3. Get testnet USDC from Circle Faucet
4. Select source and destination chains
5. Enter amount
6. Switch to source chain if needed
7. (Future) Execute swap

### Test Scenarios
- ✅ Wallet connection/disconnection
- ✅ Chain switching
- ✅ Balance display
- ✅ Amount validation
- ✅ MAX button
- ⏳ Actual swap transaction
- ⏳ Transaction status tracking

## 📚 Resources

- **Circle CCTP Docs**: https://developers.circle.com/stablecoin/docs/cctp-getting-started
- **RainbowKit Docs**: https://rainbowkit.com/docs/introduction
- **Wagmi Docs**: https://wagmi.sh/
- **WalletConnect**: https://cloud.walletconnect.com/

## ⚠️ Important Notes

1. **Wallet Separation**: Swap uses external wallets, NOT Circle SDK wallets
2. **Testnet Only**: Current implementation is for testnets only
3. **Coming Soon Banner**: Swap is functional but marked as "coming soon" until full integration
4. **Webpack Config**: Custom fallbacks added in `next.config.ts` for optional dependencies

## 🎯 Future Enhancements

- [ ] Real CCTP swap transactions
- [ ] Transaction history page
- [ ] Attestation polling UI
- [ ] Email notifications
- [ ] Multi-token support (EURC)
- [ ] Mainnet support
- [ ] Gas estimation
- [ ] Transaction receipts
- [ ] Export to CSV

---

**Last Updated**: 2025-01-17
**Status**: Phase 1 Complete, Phase 2 Pending
