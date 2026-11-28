/**
 * Simulate the exact send flow
 * Shows what happens at each step
 */

import { initiateUserControlledWalletsClient } from '@circle-fin/user-controlled-wallets';
import dotenv from 'dotenv';
import { resolve } from 'path';

dotenv.config({ path: resolve(__dirname, '../.env.local') });

const circleClient = initiateUserControlledWalletsClient({
  apiKey: process.env.CIRCLE_API_KEY!,
});

const TEST_USER_ID = '96afe666-3b53-4b57-8014-8248dac82331';

// Get amount from command line or use default
const SEND_AMOUNT = process.argv[2] ? parseFloat(process.argv[2]) : 1.0;

async function simulateSend() {
  try {
    console.log('🔄 Simulating Send Transaction\n');
    console.log(`📤 Amount to send: $${SEND_AMOUNT.toFixed(2)} USDC\n`);

    // Step 1: Create user token
    console.log('1️⃣ Creating user token...');
    const tokenRes = await circleClient.createUserToken({ userId: TEST_USER_ID });
    const userToken = tokenRes.data?.userToken;
    if (!userToken) throw new Error('Failed to create token');
    console.log('   ✅ Token created\n');

    // Step 2: Get wallet
    console.log('2️⃣ Fetching Sepolia wallet...');
    const walletsRes = await circleClient.listWallets({ userToken });
    const wallets = walletsRes.data?.wallets || [];
    const sepoliaWallet = wallets.find((w: any) => w.blockchain === 'ETH-SEPOLIA');
    if (!sepoliaWallet) throw new Error('No Sepolia wallet');
    console.log(`   ✅ Wallet: ${sepoliaWallet.address}\n`);

    // Step 3: Get balance
    console.log('3️⃣ Checking current balance...');
    const balRes = await circleClient.getWalletTokenBalance({
      userToken,
      walletId: sepoliaWallet.id,
    });

    const balances = balRes.data?.tokenBalances || [];
    const usdcBal = balances.find((b: any) =>
      b.token?.symbol === 'USDC' && !b.token?.isNative
    );

    if (!usdcBal) throw new Error('No USDC balance');

    const currentBalance = parseFloat(usdcBal.amount);
    const tokenId = usdcBal.token.id;

    console.log(`   💰 Current USDC: $${currentBalance.toFixed(2)}`);
    console.log(`   📤 Trying to send: $${SEND_AMOUNT.toFixed(2)}`);
    console.log(`   💵 Remaining after: $${(currentBalance - SEND_AMOUNT).toFixed(2)}\n`);

    // Step 4: Validate
    console.log('4️⃣ Validating transaction...');
    const estimatedGas = 2.0;
    const totalNeeded = SEND_AMOUNT + estimatedGas;

    console.log(`   Amount: $${SEND_AMOUNT.toFixed(2)}`);
    console.log(`   Est. Gas: $${estimatedGas.toFixed(2)}`);
    console.log(`   Total: $${totalNeeded.toFixed(2)}`);
    console.log(`   Available: $${currentBalance.toFixed(2)}`);

    if (currentBalance < totalNeeded) {
      console.log(`\n   ❌ INSUFFICIENT BALANCE`);
      console.log(`   Shortfall: $${(totalNeeded - currentBalance).toFixed(2)}`);
      console.log(`\n💡 Suggestion: Send max $${(currentBalance - estimatedGas).toFixed(2)}`);
      return;
    }

    console.log(`   ✅ Sufficient balance\n`);

    // Step 5: Create transaction
    console.log('5️⃣ Creating transaction...');
    const transferRes = await circleClient.createTransaction({
      userToken,
      walletId: sepoliaWallet.id,
      destinationAddress: '0x000000000000000000000000000000000000dEaD',
      tokenId,
      amounts: [SEND_AMOUNT.toFixed(6)],
      fee: { type: 'level', config: { feeLevel: 'MEDIUM' } } as any,
    });

    if (transferRes.data?.challengeId) {
      console.log(`   ✅ Transaction created!`);
      console.log(`   Challenge ID: ${transferRes.data.challengeId}`);
      console.log(`\n🎉 SUCCESS! Transaction would work in browser.\n`);
      console.log(`⚠️  Note: User would need to enter PIN to complete.\n`);
    } else {
      console.log(`   ❌ Failed to create transaction`);
      console.log(`   Response:`, transferRes.data);
    }

  } catch (error: any) {
    console.error('\n❌ Transaction failed:', error.message);
    
    if (error.response?.data) {
      console.error('\nAPI Error:');
      console.error(JSON.stringify(error.response.data, null, 2));
      
      if (error.response.data.code === 155101) {
        console.error('\n💡 Circle says: Insufficient balance for Paymaster');
        console.error('   This means: Not enough USDC to cover amount + gas');
      }
    }
  }
}

console.log('Usage: npx tsx scripts/simulate-send.ts [amount]');
console.log('Example: npx tsx scripts/simulate-send.ts 10\n');

simulateSend();
