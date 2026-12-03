-- ============================================
-- CLEAR WALLET DATA - Run in Supabase SQL Editor
-- ============================================

-- 1. Delete all wallet transactions
DELETE FROM wallet_transactions;

-- 2. Reset all wallet balances to $0
UPDATE wallets SET balance = 0;

-- 3. Verify cleanup
SELECT 'Wallet Transactions Remaining:' as check_type, COUNT(*) as count FROM wallet_transactions
UNION ALL
SELECT 'Wallets:', COUNT(*) FROM wallets;

-- 4. Show current wallet balances (should all be $0.00)
SELECT 
  user_id,
  balance,
  created_at,
  updated_at
FROM wallets
ORDER BY created_at DESC;
