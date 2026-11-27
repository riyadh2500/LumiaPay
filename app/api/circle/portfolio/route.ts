import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { circleClient } from '@/lib/circle/client';

/**
 * Circle Wallet supported chains with USDC/EURC info
 * Source: https://developers.circle.com/wallets/supported-blockchains
 * EURC chains: Ethereum, Avalanche, Base, Arc (testnet), Solana
 */
const SUPPORTED_CHAINS = [
  { id: 'ARC-TESTNET',      name: 'Arc',              shortName: 'Arc',    logo: '⬡', color: '#c8ff70', eurc: true  },
  { id: 'ETH-SEPOLIA',      name: 'Ethereum',         shortName: 'ETH',    logo: 'Ξ', color: '#627EEA', eurc: true  },
  { id: 'ARB-SEPOLIA',      name: 'Arbitrum',         shortName: 'ARB',    logo: '◈', color: '#28A0F0', eurc: false },
  { id: 'BASE-SEPOLIA',     name: 'Base',             shortName: 'Base',   logo: '◎', color: '#0052FF', eurc: true  },
  { id: 'OP-SEPOLIA',       name: 'Optimism',         shortName: 'OP',     logo: '🔴', color: '#FF0420', eurc: false },
  { id: 'MATIC-AMOY',       name: 'Polygon',          shortName: 'MATIC',  logo: '⬟', color: '#8247E5', eurc: false },
  { id: 'AVAX-FUJI',        name: 'Avalanche',        shortName: 'AVAX',   logo: '▲', color: '#E84142', eurc: true  },
  { id: 'SOL-DEVNET',       name: 'Solana',           shortName: 'SOL',    logo: '◉', color: '#9945FF', eurc: true  },
  { id: 'UNI-SEPOLIA',      name: 'Unichain',         shortName: 'UNI',    logo: '🦄', color: '#FF007A', eurc: false },
];

export async function GET(req: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    // Get user token
    const tokenRes = await circleClient.createUserToken({ userId: user.id });
    const { userToken } = tokenRes.data!;

    // Get all wallets across all chains
    const walletsRes = await circleClient.listWallets({ userToken });
    const wallets = walletsRes.data?.wallets ?? [];

    // For each wallet, get token balances
    const portfolioItems = await Promise.all(
      wallets.map(async (w: any) => {
        const chainInfo = SUPPORTED_CHAINS.find(c => c.id === w.blockchain)
        if (!chainInfo) return null

        let usdcBalance = '0'
        let eurcBalance = '0'

        try {
          const balRes = await circleClient.getWalletTokenBalance({
            userToken,
            walletId: w.id,
          })
          const balances = balRes.data?.tokenBalances ?? []

          const usdc = balances.find((b: any) => b.token?.symbol === 'USDC')
          const eurc = balances.find((b: any) => b.token?.symbol === 'EURC')

          if (usdc) usdcBalance = usdc.amount
          if (eurc && chainInfo.eurc) eurcBalance = eurc.amount
        } catch {}

        return {
          chain: chainInfo,
          walletId: w.id,
          address: w.address,
          usdcBalance,
          eurcBalance: chainInfo.eurc ? eurcBalance : null,
        }
      })
    )

    const filtered = portfolioItems.filter(Boolean)

    // Calculate totals
    const totalUsdc = filtered.reduce((sum, item) =>
      sum + parseFloat(item!.usdcBalance || '0'), 0)
    const totalEurc = filtered.reduce((sum, item) =>
      sum + parseFloat(item!.eurcBalance || '0'), 0)

    return NextResponse.json({
      portfolio: filtered,
      totalUsdc: totalUsdc.toFixed(2),
      totalEurc: totalEurc.toFixed(2),
    })

  } catch (err: any) {
    console.error('[Circle] portfolio error:', err?.response?.data || err)
    return NextResponse.json({ error: 'Failed to fetch portfolio' }, { status: 500 })
  }
}
