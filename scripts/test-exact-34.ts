/**
 * Test sending exactly $34 (85% of $40)
 * This should work according to Circle's 15% reserve rule
 */

import { initiateUserControlledWalletsClient } from '@circle-fin/user-controlled-wallets';
import dotenv from 'dotenv';
import { resolve } from 'path';

dotenv.config({ path: resolve(__dirname, '../.env.local') });

const circleClient = initiateUserControlledWalletsClient({
  apiKey: process.env.CIRCLE_API_KEY!,
});

const TEST_USER_ID = '96afe666-3b53-4b57-8014-8248dac82331';

async function testExactAmount(amount: number) {
  try {
    console.log(`\n🧪 Testing $${amount.toFixed(2)} USDC Transaction\n`);
    console.log('═'.repeat(60));

    // Create token
    const tokenRes = await circleClient.createUserToken({ userId: TEST_USER_ID });
    const userToken = tokenRes.data?.userToken;
    if (!userToken) throw new Error('Failed to create token');

    // Get wallet
    const walletsRes = await circleClient.listWallets({ userToken });
    const wallets = walletsRes.data?.wallets || [];
    const sepoliaWallet = wallets.find((w: any) => w.blockchain === 'ETH-SEPOLIA');
    if (!sepoliaWallet) throw new Error('No Sepolia wallet');

    // Get balance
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

    console.log('💰 Current State:');
    console.log(`   Balance: $${currentBalance.toFixed(2)}`);
    console.log(`   Trying to send: $${amount.toFixed(2)}`);
    console.log(`   Percentage: ${((amount / currentBalance) * 100).toFixed(1)}%`);
    console.log(`   Remaining: $${(currentBalance - amount).toFixed(2)}`);
    console.log('');

    // Try different fee levels
    const feeLevels = ['LOW', 'MEDIUM', 'HIGH'] as const;

    for (const feeLevel of feeLevels) {
      console.log(`\n📤 Attempting with fee level: ${feeLevel}`);

      try {
        const txRes = await circleClient.createTransaction({
          userToken,
          walletId: sepoliaWallet.id,
          destinationAddress: '0x000000000000000000000000000000000000dEaD',
          tokenId,
          amounts: [amount.toFixed(6)],
          fee: { type: 'level', config: { feeLevel } } as any,
        });

        if (txRes.data?.challengeId) {
          console.log(`   ✅ SUCCESS!`);
          console.log(`   Challenge ID: ${txRes.data.challengeId}`);
          console.log(`   This fee level works: ${feeLevel}`);
          break;
        } else {
          console.log(`   ❌ No challenge ID`);
        }

      } catch (error: any) {
        console.log(`   ❌ Failed with ${feeLevel}`);
        
        if (error.response?.data) {
          const errorCode = error.response.data.code;
          const errorMsg = error.response.data.message;
          
          console.log(`   Error Code: ${errorCode}`);
          console.log(`   Error: ${errorMsg}`);
          
          if (errorCode === 155258) {
            console.log(`   💡 This means Circle's Paymaster cannot process this amount with ${feeLevel} gas`);
          }
        }
      }
    }

    console.log('\n' + '═'.repeat(60));

  } catch (error: any) {
    console.error('\n❌ Test failed:', error.message);
  }
}

// Test different amounts
async function runTests() {
  const amounts = [
    1,    // Very small
    10,   // Small
    20,   // Half of 85% limit
    30,   // Close to limit
    32,   // 80%
    33,   // 82.5%
    34,   // 85% (theoretical max)
    33.5, // Just below 85%
    33,   // 82.5%
    32,   // 80%
    30,   // 75%
  ];

  console.log('🔬 Testing Multiple Amounts to Find Exact Limit\n');

  for (const amount of amounts) {
    await testExactAmount(amount);
    await new Promise(resolve => setTimeout(resolve, 1000)); // Delay between tests
  }

  console.log('\n\n✅ Test Complete!');
  console.log('Check which amounts succeeded above.');
}

// Run with specific amount or test all
const specificAmount = process.argv[2];

if (specificAmount) {
  testExactAmount(parseFloat(specificAmount));
} else {
  runTests();
}
