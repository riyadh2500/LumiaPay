/**
 * Quick script to check latest payment data
 */

const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing Supabase credentials');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkLatestPayments() {
  console.log('🔍 Fetching latest 5 payments...\n');

  const { data, error } = await supabase
    .from('payments')
    .select('id, label, amount, currency, chain_id, network, status, created_at')
    .order('created_at', { ascending: false })
    .limit(5);

  if (error) {
    console.error('❌ Error:', error);
    return;
  }

  if (!data || data.length === 0) {
    console.log('No payments found');
    return;
  }

  console.log('Latest Payments:');
  console.log('================\n');

  data.forEach((payment, index) => {
    console.log(`${index + 1}. Payment ID: ${payment.id}`);
    console.log(`   Label: ${payment.label}`);
    console.log(`   Amount: ${payment.amount} ${payment.currency}`);
    console.log(`   Chain ID: ${payment.chain_id || 'NULL'}`);
    console.log(`   Network: ${payment.network || 'NULL'}`);
    console.log(`   Status: ${payment.status}`);
    console.log(`   Created: ${payment.created_at}`);
    console.log('');
  });
}

checkLatestPayments().catch(console.error);
