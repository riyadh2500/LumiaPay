import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { circleClient } from '@/lib/circle/client';

/**
 * All Circle Wallet supported chains
 * Source: https://developers.circle.com/wallets/supported-blockchains
 * eurc: true = EURC supported on this chain
 */
const ALL_CHAINS = [
  { id: 'Arc_Testnet',          name: 'Arc',       shortName: 'Arc',   color: '#c8ff70', eurc: true  },
  { id: 'Ethereum_Sepolia',     name: 'Ethereum',  shortName: 'ETH',   color: '#627EEA', eurc: true  },
  { id: 'Arbitrum_Sepolia',     name: 'Arbitrum',  shortName: 'ARB',   color: '#28A0F0', eurc: false },
  { id: 'Base_Sepolia',         name: 'Base',      shortName: 'Base',  color: '#0052FF', eurc: true  },
  { id: 'Optimism_Sepolia',     name: 'Optimism',  shortName: 'OP',    color: '#FF0420', eurc: false },
  { id: 'Polygon_Amoy_Testnet', name: 'Polygon',   shortName: 'MATIC', color: '#8247E5', eurc: false },
  { id: 'Avalanche_Fuji',       name: 'Avalanche', shortName: 'AVAX',  color: '#E84142', eurc: true  },
  { id: 'Monad_Testnet',        name: 'Monad',     shortName: 'MON',   color: '#8B5CF6', eurc: false },
  { id: 'Aptos_Testnet',        name: 'Aptos',     shortName: 'APT',   color: '#00D4AA', eurc: false },
  { id: 'Sui_Testnet',          name: 'Sui',       shortName: 'SUI',   color: '#6FBCF0', eurc: false },
];

export async function GET(req: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    // Get user token
    const tokenRes = await circleClient.createUserToken({ userId: user.id });
    const { userToken } = tokenRes.data!;

    // Get existing wallets
    const walletsRes = await circleClient.listWallets({ userToken });
    const wallets: any[] = walletsRes.data?.wallets ?? [];

    // Build a map: blockchain -> wallet
    const walletMap: Record<string, any> = {}
    wallets.forEach(w => { walletMap[w.blockchain] = w })

    // For each wallet that exists, fetch balances
    const balanceMap: Record<string, { usdc: string; eurc: string }> = {}
    await Promise.all(
      wallets.map(async (w) => {
        try {
          const balRes = await circleClient.getWalletTokenBalance({
            userToken,
            walletId: w.id,
          })
          const bals = balRes.data?.tokenBalances ?? []
          // Only count non-native tokens to avoid duplicate counting (Arc has both native + ERC20 USDC)
          const usdc = bals.find((b: any) => b.token?.symbol === 'USDC' && !b.token?.isNative)
            ?? bals.find((b: any) => b.token?.symbol === 'USDC') // fallback for chains with only native
          const eurc = bals.find((b: any) => b.token?.symbol === 'EURC' && !b.token?.isNative)
            ?? bals.find((b: any) => b.token?.symbol === 'EURC')
          balanceMap[w.blockchain] = {
            usdc: usdc?.amount ?? '0',
            eurc: eurc?.amount ?? '0',
          }
        } catch {
          balanceMap[w.blockchain] = { usdc: '0', eurc: '0' }
        }
      })
    )

    // Build portfolio for ALL chains (show even if no wallet yet)
    const portfolio = ALL_CHAINS.map(chain => {
      const wallet = walletMap[chain.id]
      const bals = balanceMap[chain.id] ?? { usdc: '0', eurc: '0' }
      return {
        chain,
        walletId: wallet?.id ?? null,
        address: wallet?.address ?? null,
        usdcBalance: bals.usdc,
        eurcBalance: chain.eurc ? bals.eurc : null,
        hasWallet: !!wallet,
      }
    })

    const totalUsdc = portfolio.reduce((s, i) => s + parseFloat(i.usdcBalance || '0'), 0)
    const totalEurc = portfolio.reduce((s, i) => s + parseFloat(i.eurcBalance || '0'), 0)

    return NextResponse.json({
      portfolio,
      totalUsdc: totalUsdc.toFixed(2),
      totalEurc: totalEurc.toFixed(2),
      walletCount: wallets.length,
    })

  } catch (err: any) {
    console.error('[Circle] portfolio error:', err?.response?.data || err)
    return NextResponse.json({ error: 'Failed to fetch portfolio' }, { status: 500 })
  }
}
