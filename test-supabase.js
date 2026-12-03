import { createClient } from '@supabase/supabase-js';
import fs from 'fs';

// Read .env
const envContent = fs.readFileSync('.env', 'utf8');
const envVars = {};
envContent.split('\n').forEach(line => {
  const [key, ...valueParts] = line.split('=');
  if (key && valueParts.length > 0) {
    envVars[key.trim()] = valueParts.join('=').trim();
  }
});

const supabaseUrl = envVars.VITE_SUPABASE_URL;
const supabaseKey = envVars.VITE_SUPABASE_SERVICE_KEY;

console.log('Testing Supabase connection...');
console.log('URL:', supabaseUrl);
console.log('Key:', supabaseKey ? '✅ Present' : '❌ Missing');

const supabase = createClient(supabaseUrl, supabaseKey);

// Test: Count wallet transactions
console.log('\n1. Counting wallet_transactions...');
const { data: txData, error: txError } = await supabase
  .from('wallet_transactions')
  .select('id, amount, type, created_at', { count: 'exact' });

if (txError) {
  console.error('❌ Error:', txError.message);
} else {
  console.log(`✅ Found ${txData.length} transactions`);
  if (txData.length > 0) {
    console.log('\nSample transactions:');
    txData.slice(0, 5).forEach(tx => {
      console.log(`  - ${tx.type}: $${tx.amount} (${new Date(tx.created_at).toLocaleString()})`);
    });
  }
}

// Test: Count wallets
console.log('\n2. Counting wallets...');
const { data: walletData, error: walletError } = await supabase
  .from('wallets')
  .select('id, balance, user_id');

if (walletError) {
  console.error('❌ Error:', walletError.message);
} else {
  console.log(`✅ Found ${walletData.length} wallets`);
  walletData.forEach(w => {
    console.log(`  - User ${w.user_id}: $${w.balance.toFixed(2)}`);
  });
}

console.log('\n✅ Supabase connection test complete!');
