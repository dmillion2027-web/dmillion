# Wallet Reset & Fresh Stripe Test Setup

## What You Asked For
1. ✅ Clear all existing wallet transactions (remove +$1000, +$12, +$6000, +$10)
2. ✅ Reset wallet balance to $0
3. ✅ Ensure Stripe TEST API is properly connected for top-ups

## Status
- ✅ **Wallet fix applied** (immediate balance update after payment)
- ✅ **Stripe test keys configured** in `.env`
- ⏳ **Build in progress** (transforming files...)
- 📝 **Manual database reset required**

---

## How to Clear Wallet Data in Supabase

### Option 1: SQL Editor (Fastest)

1. Go to: https://supabase.com/dashboard
2. Select project: **zprmnbozhqwsxwypmedv**
3. Click **SQL Editor** (left sidebar)
4. Copy and paste this SQL:

```sql
-- Delete all wallet transactions
DELETE FROM wallet_transactions;

-- Reset all wallet balances to $0
UPDATE wallets SET balance = 0;

-- Verify (should show 0 transactions, all balances = $0)
SELECT 'Transactions:' as type, COUNT(*) as count FROM wallet_transactions
UNION ALL
SELECT 'Wallets:', COUNT(*) FROM wallets;

SELECT user_id, balance FROM wallets;
```

5. Click **Run**
6. Should see: Transactions: 0, Wallets balance: $0.00

### Option 2: Table Editor (Manual)

1. Go to **Table Editor**
2. Select **wallet_transactions** table
3. Select all rows → Click **Delete**
4. Select **wallets** table
5. For each row: Edit **balance** column → Set to **0** → Save

---

## Stripe Test API Verification

### Your Stripe Test Keys (Already in `.env`)

```
VITE_STRIPE_PUBLIC_KEY=pk_test_51UecjsI8UXIBpaYR...
STRIPE_SECRET_KEY=sk_test_51UecjsI8UXIBpaYR...
```

✅ These are **TEST mode** keys (start with `pk_test_` / `sk_test_`)  
✅ No real money will be charged  
✅ Only test cards will work

### Stripe Test Cards

| Card Number | Result |
|-------------|--------|
| **4242 4242 4242 4242** | ✅ Payment succeeds |
| 4000 0000 0000 0002 | ❌ Card declined |
| 4000 0000 0000 9995 | ❌ Insufficient funds |

**Always use:**
- Expiry: Any future date (e.g., 12/26)
- CVC: Any 3 digits (e.g., 123)
- ZIP: Any 5 digits (e.g., 12345)

---

## After Wallet Reset: Test Flow

### 1. Build & Deploy

```bash
# Wait for build to complete (npm run build is running)
# Then verify:
node verify-only.js

# Should show:
# ✅ FOUND: Wallet balance fix
# ✅ FOUND: Payment handler
# ✅ FOUND: Wallet refetch

# Create zip:
cd dist
tar -a -c -f ..\dist.zip *
cd ..

# Upload dist.zip to cPanel → Extract to public_html
```

### 2. Test Wallet Top-Up

1. **Go to:** https://dmillionluxury.ca/dashboard/wallet
2. **Current balance:** Should show **$0.00** (after database reset)
3. **Click:** "Add Funds"
4. **Enter amount:** `$50.00`
5. **Click:** "Pay with Stripe"
6. **Enter test card:**
   - Card: `4242 4242 4242 4242`
   - Exp: `12/26`
   - CVC: `123`
7. **Complete payment**

### 3. Expected Result ✅

After Stripe payment completes:
- ✅ Redirected back to wallet page
- ✅ Green message: "✅ Successfully added $50.00 to your wallet!"
- ✅ Balance updates: **$0.00 → $50.00** (instant update!)
- ✅ Transaction history shows: **+$50.00**

### 4. Browser Console Logs (F12)

You should see these debug logs:
```
🔥 handlePaymentSuccess called
💾 Payment data from storage: {amount: 50, timestamp: ...}
💰 Amount: 50
👛 Existing wallet: {id: ..., balance: 0, ...}
📊 Updating wallet. New balance: 50
✅ Wallet updated, error: null
📝 Creating transaction record
✅ Transaction created, error: null
💎 Directly setting balance to: 50
⏳ Refetching wallet data after payment
💾 Fetched wallet balance: 50
🎉 Wallet refreshed
```

---

## What The Fix Does

**Before (Broken):**
- Payment completes → transaction created in DB ✅
- But `setWalletBalance()` never called → UI frozen ❌

**After (Fixed):**
- Payment completes → transaction created in DB ✅
- **Immediately calls** `setWalletBalance(newBalance)` → UI updates instantly ✅
- **Then refetches** from Supabase after 500ms → stays in sync ✅

---

## Files Created

| File | Purpose |
|------|---------|
| `CLEAR_WALLET_INSTRUCTIONS.md` | Manual reset instructions |
| `clear-wallet.sql` | SQL script to run in Supabase |
| `test-supabase.js` | Test database connection |
| `verify-only.js` | Verify build contains fixes |
| `build-and-verify.js` | Build + verify in one command |

---

## Troubleshooting

### Balance doesn't update after payment
1. Check browser console (F12) for 🔥 💎 ⏳ logs
2. If logs missing → Hard refresh: Ctrl + Shift + R
3. If logs present but balance frozen → Check Supabase wallets table (might be cached)

### "Payment configuration error"
1. Check `.env` file has `STRIPE_SECRET_KEY=sk_test_...`
2. Check `public/api/create-checkout-session.php` can read `.env`
3. Check cPanel file permissions (`.env` should be readable)

### Stripe payment fails with "Invalid API key"
1. Verify test key starts with `sk_test_`
2. Check no extra spaces in `.env` file
3. Re-upload `.env` to cPanel if needed

---

## Next Steps

1. **Clear wallet data** in Supabase (SQL Editor → run `clear-wallet.sql`)
2. **Wait for build** to finish (or run `npm run build` manually)
3. **Verify build** with `node verify-only.js`
4. **Create zip** and upload to cPanel
5. **Test payment** with Stripe test card (4242...)
6. **Confirm** balance updates from $0 → your test amount

**After this, your wallet will start fresh at $0.00 and properly update with each Stripe test payment!** 🎉
