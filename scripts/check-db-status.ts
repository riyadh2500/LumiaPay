#!/usr/bin/env tsx
/**
 * Check Database Migration Status
 * Verifies if Phase 2 migrations are applied
 */

import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
import * as path from 'path';

// Load environment variables
dotenv.config({ path: path.join(__dirname, '..', '.env.local') });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing Supabase credentials in .env.local');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkDatabaseStatus() {
  console.log('🔍 Checking LumiaPay Database Status...\n');

  // Check Migration 001 - Payment Engine
  console.log('📦 Migration 001: Payment Engine');
  try {
    const { count: paymentsCount } = await supabase
      .from('payments')
      .select('*', { count: 'exact', head: true });
    console.log(`  ✅ payments table exists (${paymentsCount} rows)`);

    const { count: eventsCount } = await supabase
      .from('payment_events')
      .select('*', { count: 'exact', head: true });
    console.log(`  ✅ payment_events table exists (${eventsCount} rows)`);

    const { count: txCount } = await supabase
      .from('transaction_assignments')
      .select('*', { count: 'exact', head: true });
    console.log(`  ✅ transaction_assignments table exists (${txCount} rows)`);
  } catch (error: any) {
    console.log(`  ❌ Migration 001 NOT applied: ${error.message}`);
  }

  console.log('');

  // Check Migration 002 - Developer Infrastructure
  console.log('📦 Migration 002: Developer Infrastructure');
  try {
    const { count: appsCount } = await supabase
      .from('applications')
      .select('*', { count: 'exact', head: true });
    console.log(`  ✅ applications table exists (${appsCount} rows)`);

    const { count: keysCount } = await supabase
      .from('api_keys')
      .select('*', { count: 'exact', head: true });
    console.log(`  ✅ api_keys table exists (${keysCount} rows)`);
  } catch (error: any) {
    console.log(`  ❌ Migration 002 NOT applied: ${error.message}`);
    console.log(`  ⚠️  Developer API will NOT work without this migration!`);
  }

  console.log('');

  // Check Migration 003 - Rate Limiting
  console.log('📦 Migration 003: Rate Limiting');
  try {
    const { data, error } = await supabase.rpc('check_rate_limit', {
      p_key: 'test-key',
      p_max_tokens: 10,
      p_window_seconds: 60
    });
    
    if (error) throw error;
    console.log(`  ✅ check_rate_limit() function exists`);
  } catch (error: any) {
    console.log(`  ❌ Migration 003 NOT applied: ${error.message}`);
    console.log(`  ⚠️  Rate limiting will NOT work!`);
  }

  console.log('');

  // Check Migration 004 - Webhooks
  console.log('📦 Migration 004: Webhook System');
  try {
    const { count: endpointsCount } = await supabase
      .from('webhook_endpoints')
      .select('*', { count: 'exact', head: true });
    console.log(`  ✅ webhook_endpoints table exists (${endpointsCount} rows)`);

    const { count: eventsCount } = await supabase
      .from('webhook_events')
      .select('*', { count: 'exact', head: true });
    console.log(`  ✅ webhook_events table exists (${eventsCount} rows)`);

    const { count: attemptsCount } = await supabase
      .from('webhook_attempts')
      .select('*', { count: 'exact', head: true });
    console.log(`  ✅ webhook_attempts table exists (${attemptsCount} rows)`);
  } catch (error: any) {
    console.log(`  ❌ Migration 004 NOT applied: ${error.message}`);
    console.log(`  ⚠️  Webhooks will NOT work!`);
  }

  console.log('');
  console.log('=' .repeat(60));
  console.log('📊 Summary:');
  console.log('  - If all ✅ green: Database is ready!');
  console.log('  - If any ❌ red: Apply missing migrations');
  console.log('=' .repeat(60));
}

checkDatabaseStatus()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('Fatal error:', error);
    process.exit(1);
  });
