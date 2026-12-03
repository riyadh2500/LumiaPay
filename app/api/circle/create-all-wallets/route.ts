import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getCircleClient } from '@/lib/circle/client';

const ALL_CHAINS = [
  'ARC-TESTNET',
  'ETH-SEPOLIA',
  'ARB-SEPOLIA',
  'BASE-SEPOLIA',
  'OP-SEPOLIA',
  'MATIC-AMOY',
  'AVAX-FUJI',
  'MONAD-TESTNET',
];

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const circleClient = getCircleClient();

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
        challengeId: null,
      });
    }

    // Create all missing wallets in ONE call → one challengeId → user enters PIN once
    const createRes = await circleClient.createWallet({
      userToken,
      blockchains: missingChains as any,
      accountType: 'EOA',
    });

    const challengeId = createRes.data?.challengeId;
    if (!challengeId) {
      return NextResponse.json({ error: 'No challengeId returned from Circle' }, { status: 500 });
    }

    return NextResponse.json({
      userToken,
      encryptionKey,
      challengeId,
      missingChains,
    });

  } catch (err: any) {
    console.error('[Circle] create-all-wallets error:', err?.response?.data || err);
    return NextResponse.json({ error: err.message || 'Failed to create wallets' }, { status: 500 });
  }
}



