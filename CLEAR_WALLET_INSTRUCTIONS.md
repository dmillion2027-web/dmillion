# Clear Wallet Data - Manual Instructions

Since the automated script is timing out (likely RLS policy issue), here's how to manually reset the wallet in your Supabase dashboard:

## Step 1: Clear Wallet Transactions

1. Go to: https://supabase.com/dashboard
2. Select your project: **zprmnbozhqwsxwypmedv**
3. Click **Table Editor** (left sidebar)
4. Select table: **wallet_transactions**
5. Click the checkbox at the top to select all rows
6. Click the **Delete** button (trash icon)
7. Confirm deletion

**Expected result:** All transactions (+$1000, +$12, +$6000, +$10) will be deleted

## Step 2: Reset Wallet Balance

1. Still in **Table Editor**
2. Select table: **wallets**
3. For each wallet row:
   - Click on the row
   - Find the **balance** column
   - Change the value to: **0**
   - Click **Save**

**Expected result:** All wallet balances set to $0.00

## Step 3: Verify Stripe Test API Connection

Your Stripe test keys are already configured in `.env`:

```
VITE_STRIPE_PUBLIC_KEY=pk_test_51UecjsI8UXIBpaYR...
STRIPE_SECRET_KEY=sk_test_51UecjsI8UXIBpaYR...
```

✅ These are TEST keys (they start with `pk_test_` and `sk_test_`)  
✅ The PHP endpoint (`public/api/create-checkout-session.php`) reads from `.env`  
✅ The wallet fix is already applied to the source code

## Step 4: Rebuild and Deploy

After clearing the database:

```bash
# 1. Build
npm run build

# 2. Verify build contains fix
node verify-only.js

# 3. Create deployment zip
cd dist
tar -a -c -f ..\dist.zip *
cd ..
```

## Step 5: Test Wallet Top-Up

1. Upload `dist.zip` to cPanel
2. Extract to `public_html`
3. Go to: https://dmillionluxury.ca/dashboard/wallet
4. Current balance should show: **$0.00**
5. Click "Add Funds"
6. Enter amount: **$50.00**
7. Click "Pay with Stripe"
8. Use Stripe test card:
   - **Card Number:** 4242 4242 4242 4242
   - **Expiry:** 12/26
   - **CVC:** 123
   - **ZIP:** Any (e.g., 12345)
9. Complete payment

**Expected Result:**
- Redirected back to wallet page
- Green message: "✅ Successfully added $50.00 to your wallet!"
- Balance updates: $0.00 → **$50.00**
- Transaction appears in history: +$50.00

## Stripe Test Card Reference

| Card Number | Description |
|-------------|-------------|
| 4242 4242 4242 4242 | **Success** - Payment succeeds |
| 4000 0000 0000 0002 | **Decline** - Card declined |
| 4000 0000 0000 9995 | **Insufficient funds** |
| 4000 0025 0000 3155 | **Requires authentication** (3D Secure) |

Always use **any future expiry date** (e.g., 12/26) and **any 3-digit CVC** (e.g., 123).

## If Balance Still Doesn't Update

Check browser console (F12) for these debug logs:
- 🔥 handlePaymentSuccess called
- 💎 Directly setting balance to: [amount]
- ⏳ Refetching wallet data after payment
- 🎉 Wallet refreshed

If you see all these logs but balance doesn't change:
1. Hard refresh: **Ctrl + Shift + R**
2. Clear browser cache
3. Check Supabase table editor to see if balance actually updated in database

---

## Alternative: SQL Script (If You Prefer)

If you want to use SQL instead, go to **SQL Editor** in Supabase and run:

```sql
-- Delete all wallet transactions
DELETE FROM wallet_transactions;

-- Reset all wallet balances to 0
UPDATE wallets SET balance = 0;

-- Verify cleanup
SELECT * FROM wallet_transactions; -- Should return 0 rows
SELECT user_id, balance FROM wallets; -- Should show balance = 0
```

This will instantly clear everything.

---

**After clearing the wallet, the system is ready for fresh Stripe test payments starting from $0.00.**
