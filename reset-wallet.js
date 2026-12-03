import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Read .env file manually
const envPath = join(__dirname, '.env');
const envContent = fs.readFileSync(envPath, 'utf8');
const envVars = {};
envContent.split('\n').forEach(line => {
  const [key, ...valueParts] = line.split('=');
  if (key && valueParts.length > 0) {
    envVars[key.trim()] = valueParts.join('=').trim();
  }
});

const supabaseUrl = envVars.VITE_SUPABASE_URL;
const supabaseKey = envVars.VITE_SUPABASE_SERVICE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing Supabase credentials in .env');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

console.log('🧹 Clearing wallet data...\n');

async function resetWallet() {
  try {
    // 1. Delete all wallet transactions
    console.log('1. Deleting all wallet transactions...');
    const { error: txError } = await supabase
      .from('wallet_transactions')
      .delete()
      .neq('id', '00000000-0000-0000-0000-000000000000'); // Delete all
    
    if (txError) {
      console.error('Error deleting transactions:', txError);
    } else {
      console.log('   ✅ All wallet transactions deleted');
    }

    // 2. Reset all wallet balances to 0
    console.log('\n2. Resetting all wallet balances to $0...');
    const { error: walletError } = await supabase
      .from('wallets')
      .update({ balance: 0 })
      .neq('id', '00000000-0000-0000-0000-000000000000'); // Update all
    
    if (walletError) {
      console.error('Error resetting wallets:', walletError);
    } else {
      console.log('   ✅ All wallet balances reset to $0');
    }

    // 3. Verify cleanup
    console.log('\n3. Verifying cleanup...');
    const { data: txData } = await supabase
      .from('wallet_transactions')
      .select('id');
    
    const { data: walletData } = await supabase
      .from('wallets')
      .select('id, balance, user_id');
    
    console.log(`   📊 Transactions remaining: ${txData?.length || 0}`);
    console.log(`   📊 Wallets: ${walletData?.length || 0}`);
    
    if (walletData && walletData.length > 0) {
      console.log('\n   Wallet balances:');
      walletData.forEach(w => {
        console.log(`   - User ${w.user_id}: $${w.balance.toFixed(2)}`);
      });
    }

    console.log('\n✅ Wallet reset complete!');
    console.log('\n📝 Next steps:');
    console.log('   1. Build: npm run build');
    console.log('   2. Test wallet top-up with Stripe test card:');
    console.log('      Card: 4242 4242 4242 4242');
    console.log('      Exp: 12/26');
    console.log('      CVC: 123');
    console.log('   3. Balance should update from $0.00 to your test amount');

  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

resetWallet();
