import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { circleClient } from '@/lib/circle/client';
import { loadCircleSDK } from '@/lib/circle/sdk';

const ALL_CHAINS = [
  'ARC-TESTNET',
  'ETH-SEPOLIA',
  'ARB-SEPOLIA',
  'BASE-SEPOLIA',
  'OP-SEPOLIA',
  'MATIC-AMOY',
  'AVAX-FUJI',
  'APTOS-TESTNET',
  'MONAD-TESTNET',
  'Sui_Testnet',
];

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    // Get user token
    const tokenRes = await circleClient.createUserToken({ userId: user.id });
    const { userToken, encryptionKey } = tokenRes.data!;

    // Check existing wallets
    const walletsRes = await circleClient.listWallets({ userToken });
    const existingWallets = walletsRes.data?.wallets ?? [];
    const existingChains = new Set(existingWallets.map((w: any) => w.blockchain));

    // Find missing chains
    const missingChains = ALL_CHAINS.filter(c => !existingChains.has(c));

    if (missingChains.length === 0) {
      return NextResponse.json({ 
        message: 'All wallets already exist',
        existing: existingChains.size,
        total: ALL_CHAINS.length,
      });
    }

    // Create wallets for missing chains
    const results = await Promise.allSettled(
      missingChains.map(async (blockchain) => {
        try {
          const createRes = await circleClient.createWallet({
            userToken,
            blockchains: [blockchain as any],
            accountType: 'EOA',
          });

          const challengeId = createRes.data?.challengeId;
          if (!challengeId) throw new Error('No challengeId returned');

          return {
            blockchain,
            challengeId,
            status: 'created',
          };
        } catch (err: any) {
          return {
            blockchain,
            status: 'error',
            error: err.message,
          };
        }
      })
    );

    const successful = results.filter(r => r.status === 'fulfilled').map(r => (r as any).value);
    const failed = results.filter(r => r.status === 'rejected').map(r => (r as any).reason);

    // Collect all challengeIds
    const challengeIds = successful
      .filter(r => r.status === 'created')
      .map(r => r.challengeId);

    return NextResponse.json({
      userToken,
      encryptionKey,
      challengeIds,
      created: successful.length,
      failed: failed.length,
      missingChains,
      results: successful,
    });

  } catch (err: any) {
    console.error('[Circle] create-all-wallets error:', err?.response?.data || err);
    return NextResponse.json({ error: err.message || 'Failed to create wallets' }, { status: 500 });
  }
}
