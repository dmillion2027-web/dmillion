# DMILLION Wallet System Guide

## Overview
Complete wallet system for DMILLION luxury fashion store where users can:
- Add funds to their wallet via Stripe
- Receive refunds to wallet
- Pay for orders using wallet balance
- View transaction history

---

## Setup Instructions

### 1. Database Setup (Supabase)
Run the SQL in `WALLET-SETUP-SQL.sql` in your Supabase SQL Editor:

```sql
-- Creates these tables:
- wallets (stores user balances)
- wallet_transactions (transaction history)

-- Creates these functions:
- create_wallet_for_user() - Auto-creates wallet on signup
- update_wallet_balance() - Add/subtract from wallet with transaction log
```

**Important**: This SQL automatically:
- Creates wallets for all existing users
- Sets up RLS (Row Level Security) policies
- Creates triggers for new user signups

### 2. Files Created

#### Pages:
- `src/pages/WalletPage.jsx` - Main wallet page (balance + transactions)

#### Components:
- `src/components/wallet/AddFundsModal.jsx` - Modal to add funds via Stripe
- `src/components/checkout/WalletPayment.jsx` - Wallet payment option in checkout

#### Routes Added:
- `/wallet` - Wallet page (linked from dashboard)

---

## How It Works

### 1. Wallet Creation
- Automatically created when user signs up (via trigger)
- Default balance: $0.00
- Each user has ONE wallet

### 2. Adding Funds
**User Flow:**
1. Go to `/wallet` page
2. Click "Add Funds"
3. Choose quick amount ($10, $25, $50, etc.) or enter custom
4. Enter card details
5. Payment processed via Stripe
6. Funds added to wallet instantly

**Code:**
```javascript
// In AddFundsModal.jsx
await adminSupabase.rpc('update_wallet_balance', {
  p_user_id: userId,
  p_amount: 50.00,  // Amount to add
  p_type: 'deposit',
  p_description: 'Added funds via card',
  p_reference_id: paymentIntent.id
});
```

### 3. Paying with Wallet (Checkout)
**User Flow:**
1. Go to checkout
2. Choose "Wallet" payment method
3. System checks if balance >= order total
4. If sufficient, deducts from wallet
5. Order created with `payment_method: 'wallet_payment'`

**Code:**
```javascript
// In CheckoutPage.jsx (you need to integrate this)
const walletBalance = parseFloat(wallet.balance);
if (walletBalance >= total) {
  // Deduct from wallet
  await adminSupabase.rpc('update_wallet_balance', {
    p_user_id: userId,
    p_amount: -total,  // Negative = deduct
    p_type: 'purchase',
    p_description: `Order #${tracking}`,
    p_reference_id: orderId
  });
}
```

### 4. Refunds
**Admin Flow:**
1. Admin cancels order
2. Refund amount added back to user's wallet

**Code:**
```javascript
// In admin dashboard (when cancelling order)
await adminSupabase.rpc('update_wallet_balance', {
  p_user_id: userId,
  p_amount: 125.50,  // Refund amount
  p_type: 'refund',
  p_description: `Refund for cancelled order #${tracking}`,
  p_reference_id: orderId
});
```

---

## Transaction Types

| Type | Amount | Description |
|------|--------|-------------|
| `deposit` | Positive | User adds funds via Stripe |
| `refund` | Positive | Admin refunds order |
| `purchase` | Negative | User pays for order with wallet |
| `withdrawal` | Negative | (Future: user withdraws to bank) |
| `admin_adjustment` | +/- | Admin manually adjusts balance |

---

## Integration Checklist

### ✅ Completed:
- [x] Database tables created (wallets, wallet_transactions)
- [x] Wallet page UI (`/wallet`)
- [x] Add funds modal with Stripe
- [x] Transaction history display
- [x] Wallet link in dashboard menu
- [x] Wallet payment component for checkout

### ⏳ TODO (You need to do):
1. **Run the SQL** in `WALLET-SETUP-SQL.sql` in Supabase
2. **Integrate wallet payment in CheckoutPage.jsx**:
   - Replace existing payment section with `WalletPayment` component
   - Update `handlePaymentSuccess` to handle wallet payments
3. **Add refund logic in Admin Dashboard**:
   - When admin cancels order, add refund to user's wallet
4. **Test the flow**:
   - Create account → Add funds → Make purchase → Cancel order → Check refund

---

## Example: Integrating Wallet Payment in Checkout

Replace the existing payment step in `CheckoutPage.jsx`:

```javascript
// BEFORE (Card only):
<Elements stripe={stripePromise}>
  <StripePaymentForm
    total={total}
    onPaymentSuccess={handlePaymentSuccess}
    onPaymentError={handlePaymentError}
  />
</Elements>

// AFTER (Wallet + Card):
<Elements stripe={stripePromise}>
  <WalletPayment
    userId={user.id}
    total={total}
    onPaymentSuccess={handlePaymentSuccess}
    onPaymentError={handlePaymentError}
  />
</Elements>
```

Then update `handlePaymentSuccess` to check if payment was from wallet:

```javascript
const handlePaymentSuccess = async (paymentData) => {
  setLoading(true);
  try {
    const tracking = `DM${Date.now().toString().slice(-9)}`;

    // Create order
    const { data: order, error } = await adminSupabase
      .from('orders')
      .insert([{
        user_id: user?.id,
        tracking_number: tracking,
        status: 'processing',
        total_amount: total,
        shipping_address: `${shipping.address_line1}, ${shipping.city}, ${shipping.country}`,
        payment_intent_id: paymentData.id,
        payment_method: paymentData.payment_method || 'card', // 'wallet_payment' or 'card'
      }])
      .select()
      .single();

    // ... rest of order creation logic
  }
};
```

---

## Example: Adding Refund to Wallet (Admin Dashboard)

In `AdminDashboard.jsx`, when cancelling an order:

```javascript
const handleCancelOrder = async (order) => {
  try {
    // Cancel the order
    await adminSupabase
      .from('orders')
      .update({ status: 'cancelled' })
      .eq('id', order.id);

    // Refund to wallet
    if (order.payment_method === 'wallet_payment') {
      await adminSupabase.rpc('update_wallet_balance', {
        p_user_id: order.user_id,
        p_amount: parseFloat(order.total_amount),
        p_type: 'refund',
        p_description: `Refund for cancelled order #${order.tracking_number}`,
        p_reference_id: order.id
      });
      alert('Order cancelled and refunded to customer wallet!');
    } else {
      alert('Order cancelled. Refund to card will be processed manually.');
    }
  } catch (err) {
    console.error('Cancel order error:', err);
  }
};
```

---

## Security Notes

1. **RLS Policies**: Users can only see/update their own wallet
2. **Service Key**: Wallet updates use `adminSupabase` (service role key)
3. **Balance Check**: Function prevents negative balances
4. **Transaction Log**: Every wallet change is logged
5. **Atomic Updates**: Uses PostgreSQL transactions (FOR UPDATE lock)

---

## Testing Checklist

### Add Funds Test:
- [ ] Create test account
- [ ] Go to `/wallet`
- [ ] Click "Add Funds"
- [ ] Add $50 using test card: 4242 4242 4242 4242
- [ ] Check balance updated
- [ ] Check transaction shows in history

### Purchase Test:
- [ ] Add item to cart
- [ ] Go to checkout
- [ ] Fill shipping info
- [ ] Select "Wallet" payment
- [ ] Complete order
- [ ] Check wallet balance decreased
- [ ] Check transaction shows as "purchase"

### Refund Test (Admin):
- [ ] Login as admin
- [ ] Find the test order
- [ ] Cancel order
- [ ] Run refund function
- [ ] Check user's wallet balance increased
- [ ] Check transaction shows as "refund"

---

## Support

If you get errors:
1. Check Supabase SQL ran successfully (no red errors)
2. Check browser console for errors
3. Check Network tab for failed API calls
4. Verify service key is set in `.env` (`VITE_SUPABASE_SERVICE_KEY`)

---

## Next Steps

1. Run SQL in Supabase
2. Build and test locally
3. Integrate wallet payment in checkout
4. Add refund logic in admin dashboard
5. Test full flow
6. Deploy to production

---

**Made for DMILLION Luxury Fashion Store**
*One in a Million. Crafting Timeless Elegance.*
