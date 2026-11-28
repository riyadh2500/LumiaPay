/**
 * Complete wallet diagnostic
 * Checks everything that could cause "insufficient balance" error
 */

import { initiateUserControlledWalletsClient } from '@circle-fin/user-controlled-wallets';
import dotenv from 'dotenv';
import { resolve } from 'path';

dotenv.config({ path: resolve(__dirname, '../.env.local') });

const circleClient = initiateUserControlledWalletsClient({
  apiKey: process.env.CIRCLE_API_KEY!,
});

const TEST_USER_ID = '96afe666-3b53-4b57-8014-8248dac82331';

async function diagnoseWallet() {
  try {
    console.log('🔬 Complete Wallet Diagnostic\n');
    console.log('═'.repeat(60));

    // 1. User Token
    console.log('\n1️⃣ Creating User Token...');
    const tokenRes = await circleClient.createUserToken({ userId: TEST_USER_ID });
    const userToken = tokenRes.data?.userToken;
    const encryptionKey = tokenRes.data?.encryptionKey;

    if (!userToken) {
      console.log('   ❌ FAILED');
      return;
    }
    console.log('   ✅ SUCCESS');
    console.log(`   Token: ${userToken.slice(0, 20)}...`);
    console.log(`   Encryption Key: ${encryptionKey?.slice(0, 20)}...`);

    // 2. Wallet List
    console.log('\n2️⃣ Fetching Wallets...');
    const walletsRes = await circleClient.listWallets({ userToken });
    const wallets = walletsRes.data?.wallets || [];
    console.log(`   ✅ Found ${wallets.length} wallets`);

    const sepoliaWallet = wallets.find((w: any) => w.blockchain === 'ETH-SEPOLIA');
    if (!sepoliaWallet) {
      console.log('   ❌ No Sepolia wallet');
      return;
    }

    console.log(`   Wallet ID: ${sepoliaWallet.id}`);
    console.log(`   Address: ${sepoliaWallet.address}`);
    console.log(`   State: ${sepoliaWallet.state}`);
    console.log(`   Created: ${sepoliaWallet.createDate}`);

    // 3. Balance Check
    console.log('\n3️⃣ Checking Balance...');
    const balRes = await circleClient.getWalletTokenBalance({
      userToken,
      walletId: sepoliaWallet.id,
    });

    const balances = balRes.data?.tokenBalances || [];
    console.log(`   Found ${balances.length} token balances:`);

    balances.forEach((b: any) => {
      console.log(`   - ${b.token?.symbol}: ${b.amount}`);
      console.log(`     Token ID: ${b.token?.id}`);
      console.log(`     Is Native: ${b.token?.isNative}`);
      console.log(`     Decimals: ${b.token?.decimals}`);
    });

    const usdcBal = balances.find((b: any) =>
      b.token?.symbol === 'USDC' && !b.token?.isNative
    );

    if (!usdcBal) {
      console.log('\n   ❌ No USDC balance');
      return;
    }

    const balance = parseFloat(usdcBal.amount);
    const tokenId = usdcBal.token.id;

    // 4. Transaction Simulation
    console.log('\n4️⃣ Simulating Transaction...');
    console.log(`   Amount: $1.00`);
    console.log(`   Balance: $${balance.toFixed(2)}`);
    console.log(`   Remaining: $${(balance - 1).toFixed(2)}`);

    try {
      const txRes = await circleClient.createTransaction({
        userToken,
        walletId: sepoliaWallet.id,
        destinationAddress: '0x000000000000000000000000000000000000dEaD',
        tokenId,
        amounts: ['1.000000'],
        fee: { type: 'level', config: { feeLevel: 'MEDIUM' } } as any,
      });

      if (txRes.data?.challengeId) {
        console.log('   ✅ Transaction Created Successfully!');
        console.log(`   Challenge ID: ${txRes.data.challengeId}`);
        console.log(`   TX ID: ${txRes.data.id}`);
        console.log(`   State: ${txRes.data.state}`);
        
        console.log('\n' + '═'.repeat(60));
        console.log('🎉 DIAGNOSIS: Everything is working!');
        console.log('═'.repeat(60));
        console.log('\n📋 Summary:');
        console.log('   ✅ User token: OK');
        console.log('   ✅ Wallet exists: OK');
        console.log('   ✅ Balance sufficient: OK');
        console.log('   ✅ Transaction creation: OK');
        console.log('\n❓ Problem is likely in the browser/frontend:');
        console.log('   1. Browser cache - Try hard refresh (Ctrl+Shift+R)');
        console.log('   2. Circle SDK loading - Check browser console');
        console.log('   3. PIN entry - Make sure to complete PIN entry');
        console.log('   4. Network issues - Check browser Network tab');
        
      } else {
        console.log('   ❌ No challenge ID returned');
        console.log('   Response:', JSON.stringify(txRes.data, null, 2));
      }

    } catch (txError: any) {
      console.log('   ❌ Transaction Failed');
      console.log('   Error:', txError.message);
      
      if (txError.response?.data) {
        console.log('   Details:', JSON.stringify(txError.response.data, null, 2));
        
        const code = txError.response.data.code;
        if (code === 155101) {
          console.log('\n🔴 CIRCLE ERROR 155101: Paymaster Insufficient Balance');
          console.log('   This means Circle cannot deduct gas from USDC');
          console.log('   Possible causes:');
          console.log('   - Balance too low for amount + gas');
          console.log('   - Paymaster misconfiguration');
          console.log('   - Chain-specific gas estimation issue');
        }
      }
    }

  } catch (error: any) {
    console.error('\n❌ Diagnostic Failed:', error.message);
    if (error.response?.data) {
      console.error('Details:', JSON.stringify(error.response.data, null, 2));
    }
  }
}

diagnoseWallet();
