import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getCircleClient } from '@/lib/circle/client';

/**
 * POST /api/circle/cctp-transfer
 * Body: { 
 *   walletId, 
 *   amount, 
 *   tokenSymbol (USDC or EURC),
 *   fromBlockchain,
 *   toBlockchain,
 *   destinationAddress (optional - defaults to same wallet address on destination chain)
 * }
 * 
 * Note: This uses Circle's standard createTransaction API for cross-chain transfers.
 * Circle SDK automatically uses CCTP when transferring USDC/EURC between supported chains.
 * 
 * Returns { challengeId, userToken, encryptionKey }
 */
export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const circleClient = getCircleClient();

    const { 
      walletId, 
      amount, 
      tokenSymbol,
      fromBlockchain, 
      toBlockchain,
      destinationAddress 
    } = await req.json();

    // Validation
    if (!walletId || !amount || !tokenSymbol || !fromBlockchain || !toBlockchain) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    if (fromBlockchain === toBlockchain) {
      return NextResponse.json({ error: 'Source and destination chains must be different' }, { status: 400 });
    }

    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      return NextResponse.json({ error: 'Invalid amount' }, { status: 400 });
    }

    // Only USDC and EURC support CCTP
    const symbol = tokenSymbol.toUpperCase();
    if (symbol !== 'USDC' && symbol !== 'EURC') {
      return NextResponse.json({ error: 'Only USDC and EURC support cross-chain transfers via CCTP' }, { status: 400 });
    }

    console.log('[CCTP] Cross-chain transfer request:', {
      walletId,
      amount: numAmount,
      tokenSymbol: symbol,
      fromBlockchain,
      toBlockchain,
      destinationAddress: destinationAddress || 'same wallet on destination chain',
    });

    // Get user token
    const tokenRes = await circleClient.createUserToken({ userId: user.id });
    const { userToken, encryptionKey } = tokenRes.data!;

    // Get source wallet token balances
    const balRes = await circleClient.getWalletTokenBalance({ userToken, walletId });
    const bals = balRes.data?.tokenBalances ?? [];

    // Find the token to transfer (must match blockchain and symbol)
    const tokenBal = bals.find((b: any) =>
      b.token?.symbol === symbol && 
      b.token?.blockchain === fromBlockchain &&
      !b.token?.isNative // CCTP only works with ERC20 tokens, not native
    );

    if (!tokenBal?.token?.id) {
      return NextResponse.json(
        { error: `No ${symbol} balance found on ${fromBlockchain}` },
        { status: 400 }
      );
    }

    const tokenId = tokenBal.token.id;
    const currentBalance = parseFloat(tokenBal.amount || '0');

    if (currentBalance < numAmount) {
      return NextResponse.json(
        { 
          error: `Insufficient ${symbol} balance. Available: ${currentBalance}, Requested: ${numAmount}`,
          availableBalance: currentBalance,
        },
        { status: 400 }
      );
    }

    console.log('[CCTP] Token found:', {
      tokenId,
      symbol,
      blockchain: tokenBal.token.blockchain,
      currentBalance,
      requestedAmount: numAmount,
    });

    // For cross-chain transfers, we need to get the user's wallet address on the destination chain
    // If destinationAddress is not provided, we'll use the wallet's address on the destination chain
    let targetAddress = destinationAddress;
    
    if (!targetAddress) {
      // Get user's wallets to find address on destination blockchain
      const walletsRes = await circleClient.listWallets({ userToken });
      const wallets = walletsRes.data?.wallets || [];
      
      // Find wallet on destination blockchain
      const destWallet = wallets.find((w: any) => w.blockchain === toBlockchain);
      
      if (!destWallet?.address) {
        return NextResponse.json(
          { error: `No wallet found on destination chain ${toBlockchain}. Please create a wallet on this chain first.` },
          { status: 400 }
        );
      }
      
      targetAddress = destWallet.address;
      console.log('[CCTP] Using destination wallet address:', targetAddress);
    } else {
      // Validate provided destination address
      const isEVM = /^0x[0-9a-fA-F]{40}$/.test(targetAddress);
      const isAptos = /^0x[0-9a-fA-F]{64}$/.test(targetAddress);
      if (!isEVM && !isAptos) {
        return NextResponse.json({ error: 'Invalid destination wallet address format' }, { status: 400 });
      }
    }

    console.log('[CCTP] Creating cross-chain transaction...');

    // Create the cross-chain transfer transaction
    // Circle SDK handles CCTP bridging automatically when destination is on a different chain
    const transferRes = await circleClient.createTransaction({
      userToken,
      walletId,
      destinationAddress: targetAddress,
      tokenId,
      amounts: [numAmount.toString()],
      fee: { type: 'level' as const, config: { feeLevel: 'MEDIUM' } }, // Use native gas with medium priority
    });

    const challengeId = transferRes.data?.challengeId;
    if (!challengeId) {
      console.error('[CCTP] No challenge ID in response:', transferRes.data);
      return NextResponse.json({ error: 'Failed to create cross-chain transfer - no challenge ID' }, { status: 500 });
    }

    const responseData = transferRes.data as any;
    console.log('[CCTP] Cross-chain transaction created successfully:', {
      challengeId,
      transactionId: responseData?.id,
      state: responseData?.state,
      fromChain: fromBlockchain,
      toChain: toBlockchain,
    });

    return NextResponse.json({ 
      challengeId, 
      userToken, 
      encryptionKey,
      transactionId: responseData?.id,
      destinationAddress: targetAddress,
    });

  } catch (err: any) {
    console.error('[CCTP] transfer error:', {
      message: err?.message,
      code: err?.response?.data?.code,
      response: err?.response?.data,
      stack: err?.stack?.split('\n').slice(0, 3),
    });
    
    const errorCode = err?.response?.data?.code;
    const errorMessage = err?.response?.data?.message || err?.message;
    
    let userMessage = errorMessage;
    
    // Handle CCTP-specific errors
    if (errorCode === 155201) {
      userMessage = 'CCTP not supported between these chains. Please select different chains.';
    } else if (errorCode === 155202) {
      userMessage = 'Destination chain not reachable. Please try again later.';
    } else if (errorMessage?.includes('insufficient')) {
      userMessage = 'Insufficient balance for cross-chain transfer including gas fees.';
    } else if (errorMessage?.includes('not supported')) {
      userMessage = 'Cross-chain transfer not supported for this token or chain combination.';
    } else if (errorMessage?.includes('blockchain')) {
      userMessage = 'Invalid blockchain selection. Please check source and destination chains.';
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
