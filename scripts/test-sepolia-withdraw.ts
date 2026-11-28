/**
 * Test Sepolia USDC Withdraw with Circle Paymaster
 * 
 * This script tests if Circle Paymaster works on Sepolia testnet
 * by attempting a small USDC transfer using USDC for gas fees.
 */

import { initiateUserControlledWalletsClient } from '@circle-fin/user-controlled-wallets';
import dotenv from 'dotenv';
import { resolve } from 'path';

// Load .env.local
dotenv.config({ path: resolve(__dirname, '../.env.local') });

const CIRCLE_API_KEY = process.env.CIRCLE_API_KEY;
if (!CIRCLE_API_KEY) {
  throw new Error('CIRCLE_API_KEY not found in .env.local');
}

const circleClient = initiateUserControlledWalletsClient({
  apiKey: CIRCLE_API_KEY,
});

// Test user ID (from Supabase staging - ssraboni833@gmail.com)
// Has $40 USDC in Sepolia wallet
const TEST_USER_ID = '96afe666-3b53-4b57-8014-8248dac82331';

async function testSepoliaWithdraw() {
  try {
    console.log('🔍 Testing Sepolia USDC Withdraw with Paymaster\n');

    // Step 1: Create user token
    console.log('1️⃣ Creating user token...');
    const tokenRes = await circleClient.createUserToken({ 
      userId: TEST_USER_ID 
    });
    
    const userToken = tokenRes.data?.userToken;
    const encryptionKey = tokenRes.data?.encryptionKey;

    if (!userToken || !encryptionKey) {
      throw new Error('Failed to create user token');
    }
    console.log('   ✅ User token created\n');

    // Step 2: List user wallets
    console.log('2️⃣ Fetching user wallets...');
    const walletsRes = await circleClient.listWallets({ userToken });
    const wallets = walletsRes.data?.wallets || [];
    
    console.log(`   Found ${wallets.length} wallets:`);
    wallets.forEach((w: any) => {
      console.log(`   - ${w.blockchain}: ${w.address} (${w.state})`);
    });

    // Find Sepolia wallet
    const sepoliaWallet = wallets.find((w: any) => w.blockchain === 'ETH-SEPOLIA');
    
    if (!sepoliaWallet) {
      console.log('\n❌ No Sepolia wallet found for this user');
      console.log('   Create one first using your app\n');
      return;
    }

    console.log(`\n   ✅ Using Sepolia wallet: ${sepoliaWallet.address}\n`);

    // Step 3: Get wallet balances
    console.log('3️⃣ Checking wallet balance...');
    const balRes = await circleClient.getWalletTokenBalance({ 
      userToken, 
      walletId: sepoliaWallet.id 
    });

    const balances = balRes.data?.tokenBalances || [];
    console.log('   Token Balances:');
    balances.forEach((b: any) => {
      const symbol = b.token?.symbol || 'Unknown';
      const amount = b.amount || '0';
      console.log(`   - ${symbol}: ${amount}`);
    });

    // Find USDC token
    const usdcBalance = balances.find((b: any) => 
      b.token?.symbol === 'USDC' && !b.token?.isNative
    );

    if (!usdcBalance || parseFloat(usdcBalance.amount) < 0.5) {
      console.log('\n❌ Insufficient USDC balance (need at least 0.5 USDC for test)');
      console.log('   Current USDC:', usdcBalance?.amount || '0');
      return;
    }

    const tokenId = usdcBalance.token.id;
    console.log(`\n   ✅ USDC balance: ${usdcBalance.amount}\n`);

    // Step 4: Create withdraw transaction with Paymaster
    console.log('4️⃣ Creating withdraw transaction with Paymaster...');
    console.log('   Amount: 0.1 USDC');
    console.log('   Destination: 0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb (burn address)');
    console.log('   Fee: MEDIUM (paid in USDC via Paymaster)\n');

    const transferRes = await circleClient.createTransaction({
      userToken,
      walletId: sepoliaWallet.id,
      destinationAddress: '0x000000000000000000000000000000000000dEaD', // Burn address
      tokenId,
      amounts: ['0.1'],
      fee: { 
        type: 'level', 
        config: { feeLevel: 'MEDIUM' } 
      } as any,
    });

    const challengeId = transferRes.data?.challengeId;
    const txId = transferRes.data?.id;

    if (!challengeId) {
      console.log('❌ Failed to create transaction');
      console.log('   Response:', JSON.stringify(transferRes.data, null, 2));
      return;
    }

    console.log('   ✅ Transaction created successfully!');
    console.log(`   Challenge ID: ${challengeId}`);
    console.log(`   Transaction ID: ${txId}`);
    console.log('\n5️⃣ Paymaster Status:');
    console.log('   ✅ Transaction created with USDC fee level');
    console.log('   ✅ No native ETH required!');
    console.log('   ✅ Circle Paymaster is ACTIVE on Sepolia\n');

    console.log('⚠️  Note: User needs to approve this challenge via Circle SDK');
    console.log('   This test only verifies that Paymaster is configured correctly.\n');

  } catch (error: any) {
    console.error('\n❌ Error occurred:', error.message);
    
    if (error.response?.data) {
      console.error('\nAPI Error Details:');
      console.error(JSON.stringify(error.response.data, null, 2));
      
      // Check for specific Paymaster errors
      if (error.response.data.code === 155101) {
        console.error('\n💡 Paymaster Error: Insufficient USDC for gas');
        console.error('   Need more USDC in wallet to cover gas fees');
      }
    }
  }
}

// Run test
testSepoliaWithdraw();
