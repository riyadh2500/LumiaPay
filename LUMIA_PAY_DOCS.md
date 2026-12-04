# LumiaPay — Complete Documentation

> Multi-chain crypto payment gateway built on Arc Network with support for 8 EVM testnets.

---

## What is LumiaPay?

LumiaPay is a crypto payment gateway that allows merchants to accept stablecoin payments (USDC and EURC) across multiple blockchain networks. Merchants create payment links, customers scan QR codes or copy wallet addresses, and payments are automatically detected and confirmed on-chain.

**Think of it like Stripe — but for crypto, on multiple blockchains.**

---

## How It Works

```
Merchant creates payment link
        ↓
Customer opens payment page
        ↓
Customer scans QR code or copies address
        ↓
Customer sends USDC/EURC from their wallet
        ↓
LumiaPay detects transaction on-chain
        ↓
Payment confirmed automatically
```

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 15 (App Router) |
| Styling | Custom CSS (globals.css) |
| Backend | Next.js API Routes (serverless) |
| Database | Supabase (PostgreSQL) |
| Blockchain RPC | Ethers.js + Viem |
| Wallet | Circle User-Controlled Wallets |
| Email | Resend |
| QR Code | qrcode.react |
| Auth | Supabase Auth |

---

## Supported Testnets

LumiaPay currently runs on **8 testnets** (no real money involved):

| Network | Chain ID | USDC Address | EURC |
|---------|----------|-------------|------|
| **Arc Testnet** | 5042002 | `0x3600000000000000000000000000000000000000` | ✅ `0x89B50855Aa3bE2F677cD6303Cec089B5F319D72a` |
| **Ethereum Sepolia** | 11155111 | `0x1c7D4B196Cb0C7B01d743Fbc6116a902379C7238` | ✅ `0x08210F9170F89Ab7658F0B5E3fF39b0E03C594D4` |
| **Arbitrum Sepolia** | 421614 | `0x75faf114eafb1BDbe2F0316DF893fd58CE46AA4d` | ❌ |
| **Base Sepolia** | 84532 | `0x036CbD53842c5426634e7929541eC2318f3dCF7e` | ✅ `0x808456652fdb597867f38412077A9182bf77359F` |
| **Optimism Sepolia** | 11155420 | `0x5fd84259d66Cd46123540766Be93DFE6D43130D7` | ❌ |
| **Polygon Amoy** | 80002 | `0x41E94Eb019C0762f9Bfcf9Fb1E58725BfB0e7582` | ❌ |
| **Avalanche Fuji** | 43113 | `0x5425890298aed601595a70AB815c96711a31Bc65` | ✅ `0x5E44db7996c682E92a960b65AC713a54AD815c6B` |
| **Monad Testnet** | 10143 | `0x534b2f3A21130d7a60830c2Df862319e593943A3` | ❌ |

> All token addresses sourced from [Circle official docs](https://developers.circle.com/stablecoins/usdc-contract-addresses)

---

## Network RPC Details

To add these networks to MetaMask or OKX Wallet:

### Arc Testnet
```
RPC URL:   https://rpc.testnet.arc.io
Chain ID:  5042002
Symbol:    ETH
Explorer:  https://explorer.testnet.arc.io
```

### Ethereum Sepolia
```
RPC URL:   https://ethereum-sepolia-rpc.publicnode.com
Chain ID:  11155111
Symbol:    ETH
Explorer:  https://sepolia.etherscan.io
```

### Arbitrum Sepolia
```
RPC URL:   https://sepolia-rollup.arbitrum.io/rpc
Chain ID:  421614
Symbol:    ETH
Explorer:  https://sepolia.arbiscan.io
```

### Base Sepolia
```
RPC URL:   https://sepolia.base.org
Chain ID:  84532
Symbol:    ETH
Explorer:  https://sepolia.basescan.org
```

### Optimism Sepolia
```
RPC URL:   https://sepolia.optimism.io
Chain ID:  11155420
Symbol:    ETH
Explorer:  https://sepolia-optimism.etherscan.io
```

### Polygon Amoy
```
RPC URL:   https://rpc-amoy.polygon.technology
Chain ID:  80002
Symbol:    MATIC
Explorer:  https://amoy.polygonscan.com
```

### Avalanche Fuji
```
RPC URL:   https://api.avax-test.network/ext/bc/C/rpc
Chain ID:  43113
Symbol:    AVAX
Explorer:  https://testnet.snowtrace.io
```

### Monad Testnet
```
RPC URL:   https://testnet-rpc.monad.xyz
Chain ID:  10143
Symbol:    MON
Explorer:  https://testnet.monadscan.com
```

---

## Key Features

### 1. Multi-Chain Payment Links
- Merchant selects a blockchain network when creating a payment link
- Each payment link is tied to one specific chain
- Payment page shows the correct chain logo and name

### 2. QR Code Generation (EIP-681)
- QR codes use the EIP-681 standard URI format
- Format: `ethereum:<token_address>@<chain_id>/transfer?address=<wallet>&uint256=<amount>`
- Wallets that support EIP-681 (OKX Wallet, Trust Wallet, Rainbow) will auto-fill the transaction details

### 3. Automatic Payment Detection
- Checkout page polls every 5 seconds
- Backend scans blockchain for matching token transfers
- Arc Testnet: uses Arc Explorer API + RPC fallback
- Other chains: scans last 100 blocks via public RPC

### 4. Circle Wallet Integration
- Merchants connect their Circle User-Controlled Wallet
- Wallet address auto-fills when creating payment links
- Supports all 8 testnets with one wallet address

### 5. Payment Status Lifecycle
```
pending → detecting → verifying → paid
                                ↘ underpaid
                   ↘ expired
```

---

## How to Use LumiaPay

### For Merchants

**Step 1: Sign up and connect wallet**
1. Go to LumiaPay and create an account
2. Go to Settings → connect your Circle Wallet
3. Your wallet address will auto-fill on payment forms

**Step 2: Create a payment link**
1. Go to Dashboard → New Payment
2. Enter a label (e.g. "Invoice #001")
3. Enter the amount (e.g. 10)
4. Select token: USDC or EURC
5. Select blockchain network
6. Click Create Payment

**Step 3: Share the link**
- Copy the payment URL and send to your customer
- Or show the QR code directly
- Payment link expires in 15 minutes

### For Customers (Payers)

**Option 1: QR Code (mobile wallet)**
1. Open OKX Wallet / Trust Wallet / Rainbow Wallet
2. Tap the Scan / QR icon
3. Scan the QR code on the payment page
4. Confirm the transaction in your wallet
5. Payment page updates automatically

**Option 2: Manual payment**
1. Open any EVM wallet (MetaMask, OKX, etc.)
2. Switch to the correct network (shown on payment page)
3. Copy the wallet address from the payment page
4. Send the exact USDC/EURC amount
5. Payment page confirms automatically

> **Note:** MetaMask mobile does not support EIP-681 chain switching via QR. Use OKX Wallet or Trust Wallet for best experience.

---

## Getting Test Tokens

Since LumiaPay runs on testnets, all tokens have no real value.

| Network | Faucet |
|---------|--------|
| Ethereum Sepolia ETH | https://sepoliafaucet.com |
| Arbitrum Sepolia ETH | https://faucet.arbitrum.io |
| Base Sepolia ETH | https://faucet.base.org |
| Optimism Sepolia ETH | https://faucet.optimism.io |
| Polygon Amoy MATIC | https://faucet.polygon.technology |
| Avalanche Fuji AVAX | https://faucet.avax.network |
| USDC/EURC (all chains) | https://faucet.circle.com |
| Arc Testnet | https://faucet.arc.io |

---

## Environment Variables

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# Circle Wallets
CIRCLE_API_KEY=
NEXT_PUBLIC_CIRCLE_APP_ID=

# Arc Testnet (optional - has public defaults)
ARC_RPC_URL=https://rpc.testnet.arc.io
ARC_USDC_CONTRACT=0x3600000000000000000000000000000000000000
ARC_EURC_CONTRACT=0x89B50855Aa3bE2F677cD6303Cec089B5F319D72a

# Other chains (optional - all have public RPC defaults)
ETH_SEPOLIA_RPC_URL=
ARB_SEPOLIA_RPC_URL=
BASE_SEPOLIA_RPC_URL=
OP_SEPOLIA_RPC_URL=
MATIC_AMOY_RPC_URL=
AVAX_FUJI_RPC_URL=
MONAD_RPC_URL=

# Email
RESEND_API_KEY=

# Security
CRON_SECRET=
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

---

## Project Structure

```
LumiaPay/
├── app/
│   ├── api/
│   │   ├── payments/          # Payment CRUD + verification
│   │   ├── circle/            # Circle wallet API
│   │   └── cron/              # Payment expiry jobs
│   ├── dashboard/             # Merchant dashboard
│   ├── pay/[id]/              # Public checkout page
│   └── settings/              # Merchant settings
├── components/
│   ├── new-payment-form.tsx   # Create payment form
│   ├── payment-tracker.tsx    # Real-time payment status
│   └── payment-list.tsx       # Dashboard payment list
├── lib/
│   ├── chains/
│   │   ├── config.ts          # All chain configs + token addresses
│   │   └── verifier.ts        # Multi-chain RPC verification
│   ├── payment-engine/
│   │   ├── payment-service.ts # Core payment logic
│   │   ├── payment-types.ts   # TypeScript types
│   │   └── arc-explorer.ts    # Arc Explorer API
│   └── payment-uri.ts         # EIP-681 QR code URI builder
└── supabase/
    └── migrations/            # Database schema
```

---

## Database Schema

### payments table
```sql
id              UUID PRIMARY KEY
user_id         UUID (merchant)
label           TEXT
amount          TEXT
currency        TEXT (USDC | EURC)
wallet_address  TEXT
chain_id        TEXT (arc-testnet | eth-sepolia | ...)
status          TEXT (pending | detecting | verifying | paid | expired | failed)
tx_hash         TEXT
verified_amount TEXT
expires_at      TIMESTAMP
created_at      TIMESTAMP
metadata        JSONB
```

---

## Payment Verification Flow

```
1. Customer sends USDC/EURC on-chain
2. Checkout page polls /api/payments/[id]?action=verify every 5s
3. Backend calls verifyPayment()
4. For Arc Testnet:
   - Calls Arc Explorer API for token transfers
   - Falls back to RPC getLogs() if Explorer fails
5. For other chains:
   - Calls public RPC
   - Scans last 100 blocks for Transfer events
   - Matches: recipient address + amount + timestamp
6. On match: status → paid, tx_hash saved
7. Frontend shows "Payment confirmed"
```

---

## Known Limitations (Testnet)

| Limitation | Reason |
|-----------|--------|
| MetaMask mobile QR scan goes to wrong network | MetaMask ignores EIP-681 chain ID on mobile |
| Verification may take 10-30s on non-Arc chains | Public RPC rate limits |
| Payment links expire in 15 minutes | Security best practice |
| Circle Wallet only on Arc by default | Need to create wallets on other chains manually |
| EURC not available on all chains | Circle has limited EURC testnet deployments |

---

## Recommended Wallets for Testing

| Wallet | EIP-681 QR Support | Testnet Support |
|--------|-------------------|-----------------|
| **OKX Wallet** | ✅ Best | ✅ All chains |
| **Trust Wallet** | ✅ Good | ✅ All chains |
| **Rainbow Wallet** | ✅ Good | ✅ All chains |
| **Coinbase Wallet** | ✅ Good | ✅ All chains |
| **MetaMask Desktop** | ✅ Good | ✅ All chains |
| **MetaMask Mobile** | ❌ Ignores chain ID | ✅ All chains |

---

*LumiaPay — Built with Next.js, Supabase, Circle, and love for crypto payments.*
