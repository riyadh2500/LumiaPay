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

---

## API Reference

All API endpoints are relative to your LumiaPay base URL (e.g. `http://localhost:3000`).

---

### POST `/api/payments`
Create a new payment intent.

**Request Body:**
```json
{
  "label": "Invoice #001",
  "amount": "10.00",
  "currency": "USDC",
  "chain_id": "eth-sepolia"
}
```

**Response:**
```json
{
  "id": "uuid-here",
  "label": "Invoice #001",
  "amount": "10.00",
  "currency": "USDC",
  "chain_id": "eth-sepolia",
  "wallet_address": "0x...",
  "status": "pending",
  "expires_at": "2024-01-01T00:15:00Z",
  "created_at": "2024-01-01T00:00:00Z"
}
```

**Supported `chain_id` values:**
- `arc-testnet`
- `eth-sepolia`
- `arb-sepolia`
- `base-sepolia`
- `op-sepolia`
- `matic-amoy`
- `avax-fuji`
- `monad-testnet`

---

### GET `/api/payments/[id]`
Get a single payment by ID.

**Response:**
```json
{
  "id": "uuid-here",
  "status": "paid",
  "tx_hash": "0x...",
  "verified_amount": "10.00",
  "chain_id": "eth-sepolia"
}
```

---

### POST `/api/payments/[id]?action=verify`
Trigger on-chain verification for a payment. Called by the checkout page every 5 seconds.

**Response:**
```json
{
  "status": "paid",
  "txHash": "0x...",
  "reason": "Payment successfully verified",
  "details": {
    "expected_amount": "10.00",
    "received_amount": "10.00",
    "block_number": "12345678"
  }
}
```

---

### DELETE `/api/payments/[id]`
Cancel a pending payment. Only the merchant who created it can cancel.

**Response:**
```json
{
  "success": true
}
```

---

### GET `/api/circle/wallet`
Get the connected Circle Wallet address for the authenticated merchant.

**Response:**
```json
{
  "wallet": {
    "id": "wallet-uuid",
    "address": "0x...",
    "blockchain": "ETH-SEPOLIA"
  }
}
```

---

### GET `/api/circle/portfolio`
Get token balances across all chains for the connected Circle Wallet.

**Response:**
```json
{
  "balances": [
    {
      "chain": "ETH-SEPOLIA",
      "token": "USDC",
      "amount": "25.50"
    },
    {
      "chain": "ARC-TESTNET",
      "token": "USDC",
      "amount": "10.00"
    }
  ]
}
```

---

## Payment Lifecycle — Detailed

Every payment goes through a defined set of statuses. Here is what each one means:

### `pending`
- Payment link has been created
- Waiting for the customer to send funds
- Checkout page shows QR code and address
- Payment will auto-expire after 15 minutes

### `detecting`
- LumiaPay has started scanning the blockchain
- Triggered when the checkout page calls the verify endpoint
- Backend is querying the blockchain for matching transactions

### `verifying`
- A matching transaction has been found
- LumiaPay is confirming the transaction details:
  - Correct recipient address
  - Correct token (USDC/EURC)
  - Amount matches (within 1% tolerance)
  - Transaction timestamp is after payment creation

### `paid`
- Payment fully verified
- Transaction hash saved to database
- Merchant can see payment in dashboard
- Terminal state — cannot change

### `underpaid`
- Customer sent less than the required amount
- Requires manual review
- LumiaPay records the received amount

### `expired`
- 15 minutes passed without payment
- Payment link is no longer active
- Customer must ask merchant for a new link

### `failed`
- Permanent failure (e.g. cancelled by merchant)
- Terminal state

### `review_required`
- Edge case: same transaction used for multiple payments
- Requires manual review by merchant

---

## Circle Wallet Setup — Step by Step

Circle Wallets allow merchants to receive payments without managing private keys directly.

### Step 1: Create a Circle Account
1. Go to [https://console.circle.com](https://console.circle.com)
2. Click "Sign Up" and create a free account
3. Verify your email address

### Step 2: Create an App
1. In the Circle Console, go to **User-Controlled Wallets**
2. Click **"Create New App"**
3. Give it a name (e.g. "LumiaPay")
4. Select **"Testnet"** environment
5. Copy your **App ID** — this is `NEXT_PUBLIC_CIRCLE_APP_ID`

### Step 3: Get API Key
1. Go to **Settings → API Keys**
2. Click **"Create API Key"**
3. Copy the key — this is `CIRCLE_API_KEY`
4. Format: `TEST_API_KEY:xxxx:xxxx`

### Step 4: Add to LumiaPay
Add to your `.env.local`:
```env
CIRCLE_API_KEY=TEST_API_KEY:your_key_here
NEXT_PUBLIC_CIRCLE_APP_ID=your_app_id_here
```

### Step 5: Connect in LumiaPay
1. Start LumiaPay (`npm run dev`)
2. Log in to your merchant account
3. Go to **Settings**
4. Click **"Connect Circle Wallet"**
5. Complete the Circle SDK flow (set PIN)
6. Your wallet address will appear

### Step 6: Create Wallets on Other Chains
By default, Circle creates a wallet on Arc Testnet. To receive on other chains:
1. Go to Settings
2. Click **"Create All Wallets"**
3. Circle will create wallets on all supported chains
4. All chains share the same EVM address

---

## Deployment Guide (Vercel)

### Step 1: Prepare Repository
```bash
git clone https://github.com/riyadh2500/LumiaPay.git
cd LumiaPay
```

### Step 2: Create Supabase Project
1. Go to [https://supabase.com](https://supabase.com)
2. Create a new project
3. Go to **Settings → API** and copy:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
4. Run database migrations from `supabase/migrations/`

### Step 3: Deploy to Vercel
1. Go to [https://vercel.com](https://vercel.com)
2. Click **"New Project"**
3. Import your GitHub repository
4. Add all environment variables from `.env.local`
5. Change `NEXT_PUBLIC_SITE_URL` to your Vercel domain
6. Click **Deploy**

### Step 4: Set Up Cron Jobs
LumiaPay uses cron jobs to auto-expire payments.

In Vercel, go to your project settings and add:
- **Cron Job**: `GET /api/cron/monitor-payments` every 5 minutes
- **Cron Job**: `GET /api/cron/process-webhooks` every minute

Add `CRON_SECRET` environment variable for security.

### Step 5: Verify Deployment
1. Visit your Vercel domain
2. Create a test account
3. Connect Circle Wallet
4. Create a test payment
5. Send testnet USDC and verify detection works

---

## Testing Guide — End to End

### Prerequisites
- LumiaPay running locally (`npm run dev`)
- MetaMask or OKX Wallet installed
- Testnet networks added to wallet
- Test USDC tokens from faucet

### Test 1: Arc Testnet Payment
```
1. Create payment: Arc Testnet, 1 USDC
2. Open payment link
3. In MetaMask: switch to Arc Testnet
4. Send 1 USDC to the displayed address
5. Wait 5-10 seconds
6. Payment page should show "Payment confirmed"
7. Check dashboard — payment shows as paid
```

### Test 2: Ethereum Sepolia Payment
```
1. Create payment: Ethereum Sepolia, 2 USDC
2. Open payment link
3. In OKX Wallet: scan QR code
4. OKX auto-fills amount and address
5. Confirm transaction
6. Wait 15-30 seconds (Sepolia is slower than Arc)
7. Payment confirmed
```

### Test 3: Expired Payment
```
1. Create payment: any chain, any amount
2. Do NOT send payment
3. Wait 15 minutes
4. Payment page should show "Payment expired"
5. Dashboard shows expired status
```

### Test 4: EURC Payment
```
1. Create payment: Arc Testnet, 5 EURC
2. Add EURC token to MetaMask:
   Contract: 0x89B50855Aa3bE2F677cD6303Cec089B5F319D72a
3. Send 5 EURC to displayed address
4. Payment confirmed
```

### Test 5: Multi-Chain (All 8 Networks)
```
Repeat Test 1 for each chain:
- arc-testnet
- eth-sepolia
- arb-sepolia
- base-sepolia
- op-sepolia
- matic-amoy
- avax-fuji
- monad-testnet
```

---

## Troubleshooting

### "Failed to create payment intent"
- **Cause:** Database `chain_id` column missing
- **Fix:** Run migration: `ALTER TABLE payments ADD COLUMN IF NOT EXISTS chain_id TEXT NOT NULL DEFAULT 'arc-testnet';`

### "No wallet connected"
- **Cause:** Circle Wallet not connected in Settings
- **Fix:** Go to Settings → Connect Circle Wallet → complete setup

### Payment stuck on "detecting"
- **Cause 1:** Wrong network — you sent on Ethereum but payment is on Arc
- **Fix:** Check which network is shown on payment page and use that network
- **Cause 2:** Public RPC timeout
- **Fix:** Add custom RPC URLs to `.env.local` (Alchemy/Infura)

### QR code scan goes to wrong network (MetaMask mobile)
- **Cause:** MetaMask mobile ignores EIP-681 chain ID
- **Fix:** Use OKX Wallet or Trust Wallet instead, or switch network manually

### "Settled in 0.0 seconds" showing
- **Cause:** Payment was already paid before the page loaded
- **Fix:** This is cosmetic only — payment is correctly confirmed

### Circle Wallet shows $0.00 on all chains
- **Cause:** Wallets not created on other chains yet
- **Fix:** Settings → "Create All Wallets" button

### Build error: `@x402/evm/upto/client not found`
- **Cause:** WalletConnect adapter conflict with Coinbase SDK
- **Fix:** Remove `coinbaseWallet` from wagmi connectors

---

## Security

### Rate Limiting
LumiaPay has rate limiting on all sensitive endpoints:

| Endpoint | Limit | Type |
|----------|-------|------|
| `POST /api/payments` | 10 req/min | Per user |
| `POST /api/payments/[id]?action=verify` | 10 req/min | Per IP (fail-closed) |
| `GET /api/payments/[id]` | 60 req/min | Per IP |
| `DELETE /api/payments/[id]` | 20 req/min | Per user |

### Input Validation
All payment inputs are validated:
- **Amount:** Must be a positive decimal number
- **Currency:** Must be `USDC` or `EURC`
- **Chain ID:** Must be one of the 8 supported chains
- **Wallet address:** Must be a valid EVM address (0x + 40 hex chars)

### Anti-Fraud
- Each transaction hash can only be used once (uniqueness enforced at DB level)
- Payments have a 15-minute expiry window
- Amount tolerance is 1% (prevents dust attacks)
- Transactions must be after payment creation timestamp

### Authentication
- All merchant endpoints require Supabase auth session
- Service role key is server-side only (never exposed to client)
- Cron jobs protected by `CRON_SECRET` header

---

## Webhooks (Developer API)

LumiaPay supports webhooks for payment events. Register your webhook URL in the Developer section.

### Supported Events

| Event | Triggered When |
|-------|---------------|
| `payment.created` | New payment link created |
| `payment.paid` | Payment successfully verified |
| `payment.expired` | Payment link expired |
| `payment.underpaid` | Customer sent less than required |
| `payment.failed` | Payment cancelled or failed |

### Webhook Payload
```json
{
  "event": "payment.paid",
  "payment_id": "uuid-here",
  "timestamp": "2024-01-01T00:05:00Z",
  "data": {
    "id": "uuid-here",
    "label": "Invoice #001",
    "amount": "10.00",
    "currency": "USDC",
    "chain_id": "eth-sepolia",
    "tx_hash": "0x...",
    "verified_amount": "10.00",
    "status": "paid"
  }
}
```

### Webhook Security
All webhook requests include an `X-LumiaPay-Signature` header.
Verify it in your server:
```javascript
const signature = req.headers['x-lumiapay-signature'];
const expected = crypto
  .createHmac('sha256', YOUR_WEBHOOK_SECRET)
  .update(JSON.stringify(req.body))
  .digest('hex');

if (signature !== expected) {
  return res.status(401).send('Invalid signature');
}
```

### Registering a Webhook
1. Go to LumiaPay Dashboard → Developer
2. Click "Create Application"
3. Add your webhook URL
4. Select which events to subscribe to
5. Copy the webhook secret

---

## Glossary

| Term | Meaning |
|------|---------|
| **EIP-681** | Ethereum standard for payment request URIs in QR codes |
| **USDC** | USD Coin — dollar-backed stablecoin by Circle |
| **EURC** | Euro Coin — euro-backed stablecoin by Circle |
| **Circle Wallet** | Non-custodial wallet managed by Circle SDK |
| **Testnet** | Test blockchain with no real money |
| **Chain ID** | Unique number identifying a blockchain network |
| **RPC** | Remote Procedure Call — connection to a blockchain node |
| **ERC-20** | Ethereum token standard (USDC and EURC are ERC-20) |
| **Transfer event** | Blockchain log emitted when tokens are sent |
| **Arc Testnet** | Circle's own high-performance test blockchain |
| **TTL** | Time-to-live — how long a payment link is valid (15 min) |
| **tx_hash** | Unique identifier for a blockchain transaction |

---

## Changelog

### Latest (current)
- ✅ Multi-chain support: 8 testnets
- ✅ Correct EURC addresses from Circle official docs
- ✅ Correct Monad USDC address
- ✅ Payment tracker removed from confirmed page
- ✅ EIP-681 QR codes for all chains
- ✅ No default chain — user must select
- ✅ Token filtering (EURC only on supported chains)

### Previous
- ✅ Arc Testnet single-chain support
- ✅ Circle Wallet auto-connect
- ✅ Real-time payment tracking
- ✅ Payment expiry cron job
- ✅ Developer API + webhooks
- ✅ Rate limiting on all endpoints

---

*LumiaPay — Built with Next.js, Supabase, Circle, and love for crypto payments.*
