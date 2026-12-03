import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getCircleClient } from '@/lib/circle/client';

/**
 * POST /api/circle/withdraw
 * Body: { walletId, destinationAddress, amount, symbol, blockchain }
 * Returns { challengeId, userToken, encryptionKey }
 */
export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const circleClient = getCircleClient();

    const { walletId, destinationAddress, amount, symbol, blockchain, isNative } = await req.json();

    if (!walletId || !destinationAddress || !amount) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      return NextResponse.json({ error: 'Invalid amount' }, { status: 400 });
    }

    // Address validation — EVM or Aptos
    const isEVM = /^0x[0-9a-fA-F]{40}$/.test(destinationAddress);
    const isAptos = /^0x[0-9a-fA-F]{64}$/.test(destinationAddress);
    if (!isEVM && !isAptos) {
      return NextResponse.json({ error: 'Invalid wallet address format' }, { status: 400 });
    }

    // Get user token
    const tokenRes = await circleClient.createUserToken({ userId: user.id });
    const { userToken, encryptionKey } = tokenRes.data!;

    // Get wallet token balances to find the Circle token ID
    const balRes = await circleClient.getWalletTokenBalance({ userToken, walletId });
    const bals = balRes.data?.tokenBalances ?? [];

    const tokenSymbol = (symbol || 'USDC').toUpperCase();

    // Find the token - either native or ERC20
    let tokenBal;
    if (isNative) {
      // For native tokens (ETH, MATIC, AVAX, etc.)
      tokenBal = bals.find((b: any) => b.token?.isNative === true);
    } else {
      // For ERC20 tokens (USDC, EURC)
      tokenBal = bals.find((b: any) =>
        b.token?.symbol === tokenSymbol && !b.token?.isNative
      );
      // Fallback: any token with matching symbol
      if (!tokenBal) {
        tokenBal = bals.find((b: any) => b.token?.symbol === tokenSymbol);
      }
    }

    if (!tokenBal?.token?.id) {
      return NextResponse.json(
        { error: `No ${isNative ? 'native token' : tokenSymbol} balance found in this wallet` },
        { status: 400 }
      );
    }

    const tokenId = tokenBal.token.id;

    // Check if sufficient balance for transaction + estimated gas
    const currentBalance = parseFloat(tokenBal.amount || '0');
    const requestedAmount = numAmount;
    
    console.log('[Circle] Transaction request:', {
      blockchain,
      walletId,
      tokenId,
      currentBalance,
      requestedAmount,
      destinationAddress,
    });

    console.log('[Circle] Creating transaction with native gas payment...');

    const transferRes = await circleClient.createTransaction({
      userToken,
      walletId,
      destinationAddress,
      tokenId,
      amounts: [numAmount.toString()],
      fee: { type: 'level' as const, config: { feeLevel: 'MEDIUM' } }, // Use native gas with medium priority
    });

    const challengeId = transferRes.data?.challengeId;
    if (!challengeId) {
      console.error('[Circle] No challenge ID in response:', transferRes.data);
      return NextResponse.json({ error: 'Failed to create transfer - no challenge ID' }, { status: 500 });
    }

    const responseData = transferRes.data as any;
    console.log('[Circle] Transaction created successfully:', {
      challengeId,
      transactionId: responseData?.id,
      state: responseData?.state,
    });

    return NextResponse.json({ challengeId, userToken, encryptionKey });

  } catch (err: any) {
    console.error('[Circle] withdraw error:', {
      message: err?.message,
      code: err?.response?.data?.code,
      response: err?.response?.data,
      stack: err?.stack?.split('\n').slice(0, 3),
    });
    
    // Handle specific Circle API error codes
    const errorCode = err?.response?.data?.code;
    const errorMessage = err?.response?.data?.message || err?.message;
    
    let userMessage = errorMessage;
    
    if (errorCode === 155101) {
      // Insufficient balance for Paymaster
      userMessage = 'Insufficient USDC balance to cover transaction and gas fees. Please reduce amount or add more USDC.';
    } else if (errorCode === 155102) {
      // Paymaster not available
      userMessage = 'Gas payment in USDC not available on this chain. Native token required.';
    } else if (errorMessage?.includes('insufficient')) {
      userMessage = 'Insufficient balance. Please check your wallet balance and try a smaller amount.';
    } else if (errorMessage?.includes('not found')) {
      userMessage = 'Wallet or token not found. Please refresh and try again.';
    }
    
    return NextResponse.json(
      { 
        error: userMessage,
        code: errorCode,
        details: err?.response?.data || null,
      },
      { status: err?.response?.status || 500 }
    );
  }
}



