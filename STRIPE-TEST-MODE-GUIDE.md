# ✅ STRIPE TEST MODE - TESTING GUIDE

## Stripe Keys Changed

### Before (LIVE MODE ❌):
```
VITE_STRIPE_PUBLIC_KEY=pk_live_51UecjsI8UXIBpaYR...
STRIPE_SECRET_KEY=sk_live_... (live secret key)
```

### After (TEST MODE ✅):
```
VITE_STRIPE_PUBLIC_KEY=pk_test_51UecjsI8UXIBpaYRB5ZG9XkroCOuKmzgshI8K8iVWxQvQBXwQIXjN51mFLNlGhvMuDhNfDdqLQEoT1yqrQQQpfL400uQ8R2MPZ
STRIPE_SECRET_KEY=sk_test_51UecjsI8UXIBpaYRIZ1D8G2j3YPXgpqWTqfJJN8dxhR8ByMx4wdLGP4wZxSLvxZBzkHsZZA5Ir6R2ZGYBZQaCQsI00z9xnKZtc
```

**What This Means:**
- ✅ **NO REAL MONEY** will be charged
- ✅ You can test with fake cards
- ✅ Payments will appear in Stripe Test Dashboard
- ✅ Perfect for testing wallet, checkout, refunds

---

## Test Card Numbers

### Successful Payments:
| Card Number | Brand | CVC | Expiry |
|-------------|-------|-----|--------|
| `4242 4242 4242 4242` | Visa | Any 3 digits | Any future date |
| `5555 5555 5555 4444` | Mastercard | Any 3 digits | Any future date |
| `3782 822463 10005` | Amex | Any 4 digits | Any future date |

### Failed Payments (for testing errors):
| Card Number | Error Type |
|-------------|------------|
| `4000 0000 0000 0002` | Card declined |
| `4000 0000 0000 9995` | Insufficient funds |
| `4000 0000 0000 0069` | Expired card |

**Example:**
- Card: `4242 4242 4242 4242`
- Expiry: `12/34` (any future date)
- CVC: `123` (any 3 digits)
- ZIP: `12345` (any 5 digits)

---

## What to Test Now

### 1. Checkout with Card Payment
1. Add item to cart
2. Go to checkout
3. Fill shipping info
4. Use test card: `4242 4242 4242 4242`
5. Complete payment
6. ✅ Order should be created
7. ✅ Check inbox for order confirmation message

### 2. Wallet - Add Funds
1. Go to Dashboard → My Wallet
2. Click "Add Funds"
3. Enter $50
4. Use test card: `4242 4242 4242 4242`
5. ✅ $50 should be added to wallet
6. ✅ Check transaction history

### 3. Wallet - Pay with Wallet
1. Add item to cart (make sure price < wallet balance)
2. Go to checkout
3. Select "Wallet" payment method
4. Complete order
5. ✅ Order created
6. ✅ Wallet balance decreased
7. ✅ Check inbox for order confirmation
8. ✅ Check wallet transactions

### 4. Order Status Updates
1. Login as admin
2. Find test order
3. Update status to "shipped"
4. Logout and login as customer
5. Go to Dashboard → Inbox
6. ✅ Should see "Order Status Update" message

### 5. Refunds to Wallet
1. Admin cancels order
2. Run refund to wallet (see WALLET-SYSTEM-GUIDE.md)
3. Customer checks wallet
4. ✅ Balance increased
5. Customer checks inbox
6. ✅ Should see "Refund Processed" message

---

## Files Changed

### Updated:
- `.env` - Changed to test keys
- `public/.env` - Added test secret key

### Included in dist.zip:
- ✅ `dist/.env` - Test secret key (for PHP)
- ✅ All compiled code with test public key

---

## Build Info

**File:** dist.zip  
**Size:** 2.35 MB (2,461,685 bytes)  
**Files:** 19 (includes .env file)  
**Main JS:** main-ClzQc9G4.js  
**Mode:** ✅ TEST MODE (no real charges)

---

## Deployment for Testing

### Upload to Test Domain:
1. Create subdomain: test.dmillionluxury.ca
2. Upload dist.zip
3. Extract to subdomain root
4. Test all features with fake cards

**OR Upload to Main Domain:**
1. Upload dist.zip to public_html
2. Extract
3. **Everyone can test** with fake cards
4. No real charges will happen

---

## Switching Back to Live Mode

When ready to go live with real payments:

### 1. Update `.env` file on server:
```
VITE_STRIPE_PUBLIC_KEY=pk_live_51UecjsI8UXIBpaYRxDAvYJ8RXPid4Q7lh4ijAwnfkzCOqlXrl56qL9el6lJ6ZasQeC0qDcuV2H82DO632yDfmphq00UcQE9khx
STRIPE_SECRET_KEY=sk_live_[YOUR_LIVE_SECRET_KEY]
```

### 2. Update `dist/.env`:
```
STRIPE_SECRET_KEY=sk_live_[YOUR_LIVE_SECRET_KEY]
```

### 3. Rebuild locally:
```bash
# Change keys in .env
npm run build
# Upload new dist.zip
```

---

## Stripe Dashboard

### View Test Payments:
1. Go to: https://dashboard.stripe.com/test/payments
2. Login to your Stripe account
3. Click "Test mode" toggle (top right)
4. See all test transactions

### View Test Data:
- **Payments:** https://dashboard.stripe.com/test/payments
- **Customers:** https://dashboard.stripe.com/test/customers
- **Logs:** https://dashboard.stripe.com/test/logs

---

## Important Notes

### ⚠️ Current Mode: TEST
- ✅ No real money will be charged
- ✅ Only test cards work
- ✅ Real cards will be declined
- ✅ Perfect for testing all features

### 💡 Test Everything:
- [ ] Checkout with test card
- [ ] Add funds to wallet
- [ ] Pay with wallet
- [ ] Order confirmations in inbox
- [ ] Order status updates
- [ ] Refunds to wallet
- [ ] Failed payment handling

### 🔒 Security:
- Test keys are safe to expose
- Live keys should NEVER be in git or public
- .env files should be in .gitignore

---

## Test Checklist

### Basic Flow:
- [ ] Create account
- [ ] Check inbox for welcome message
- [ ] Add item to cart
- [ ] Checkout with card (4242...)
- [ ] Check order created
- [ ] Check inbox for order confirmation
- [ ] Admin updates order status
- [ ] Check inbox for status update

### Wallet Flow:
- [ ] Go to wallet page
- [ ] Add $100 (use 4242... card)
- [ ] Check balance updated
- [ ] Check wallet transaction
- [ ] Add item to cart ($50)
- [ ] Checkout with wallet
- [ ] Check balance decreased
- [ ] Check wallet transaction (purchase)
- [ ] Check inbox for order confirmation

### Refund Flow:
- [ ] Admin cancels order
- [ ] Admin refunds to wallet
- [ ] Check wallet balance increased
- [ ] Check wallet transaction (refund)
- [ ] Check inbox for refund message

---

## Common Test Scenarios

### 1. First Time User Journey:
```
1. Sign up
2. Check inbox → welcome message ✅
3. Browse & add to cart
4. Checkout with card
5. Check inbox → order confirmation ✅
6. Wait for status update
7. Check inbox → shipped notification ✅
```

### 2. Wallet User Journey:
```
1. Add $200 to wallet (test card)
2. Buy item for $150
3. Pay with wallet
4. Check balance = $50
5. Cancel order
6. Admin refunds $150
7. Check balance = $200
8. Check inbox for refund message ✅
```

### 3. Failed Payment Test:
```
1. Try checkout with 4000 0000 0000 0002
2. Payment should fail
3. Try again with 4242 4242 4242 4242
4. Payment succeeds ✅
```

---

## Ready to Test!

**Upload dist.zip and start testing with:**
- Card: `4242 4242 4242 4242`
- Expiry: Any future date
- CVC: Any 3 digits

**No real charges. Everything is safe to test!** 🧪✅

---

**Made for DMILLION Luxury Fashion Store**  
*One in a Million. Crafting Timeless Elegance.*
