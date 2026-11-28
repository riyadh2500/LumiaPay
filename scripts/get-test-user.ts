/**
 * Get a test user from Supabase for Circle wallet testing
 */

import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import { resolve } from 'path';

dotenv.config({ path: resolve(__dirname, '../.env.local') });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

const supabase = createClient(supabaseUrl, supabaseKey);

async function getTestUser() {
  try {
    console.log('🔍 Fetching users from Supabase...\n');

    const { data: users, error } = await supabase.auth.admin.listUsers();

    if (error) {
      throw error;
    }

    if (!users || users.users.length === 0) {
      console.log('❌ No users found in Supabase');
      return;
    }

    console.log(`✅ Found ${users.users.length} users:\n`);

    users.users.forEach((user, i) => {
      console.log(`${i + 1}. ${user.email}`);
      console.log(`   ID: ${user.id}`);
      console.log(`   Created: ${new Date(user.created_at).toLocaleString()}\n`);
    });

    console.log('Use any of these user IDs in test-sepolia-withdraw.ts');

  } catch (error: any) {
    console.error('❌ Error:', error.message);
  }
}

getTestUser();
