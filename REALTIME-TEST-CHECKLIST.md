# Real-Time Features Test Checklist

Upload the latest `dist.zip` to cPanel, then test each feature below.

## 🛒 Cart Real-Time Tests

### Test 1: Add to Cart
1. Open two browser tabs (or one normal + one incognito)
2. Log in as the same user in both tabs
3. Add a product to cart in Tab 1
4. **Expected**: Tab 2 cart count updates instantly (top right header)

### Test 2: Remove from Cart
1. In Tab 1, go to `/cart` and remove an item
2. **Expected**: Tab 2 cart page updates instantly, item disappears

### Test 3: Update Quantity
1. In Tab 1, change quantity of a cart item
2. **Expected**: Tab 2 shows new quantity and updated total price

---

## ❤️ Wishlist Real-Time Tests

### Test 4: Add to Wishlist
1. Open two tabs, same user logged in
2. In Tab 1, click heart icon on a product
3. **Expected**: Tab 2 wishlist count updates in header
4. Go to `/dashboard/wishlist` in Tab 2
5. **Expected**: New product appears instantly

### Test 5: Remove from Wishlist
1. In Tab 1, remove an item from wishlist
2. **Expected**: Tab 2 wishlist page updates, item disappears

---

## 📦 Orders Real-Time Tests

### Test 6: New Order Creation
1. Open two tabs, same user logged in
2. In Tab 1, complete a checkout and create an order
3. Go to `/dashboard/orders` in Tab 2
4. **Expected**: New order appears instantly at the top

### Test 7: Cancel Order
1. In Tab 1, cancel a pending/processing order
2. **Expected**: 
   - Tab 2 order status changes to "cancelled" with red badge
   - Order card background turns light red
   - Status updates within 1 second

### Test 8: Dashboard Overview Stats
1. In Tab 1, place a new order
2. Go to `/dashboard` in Tab 2
3. **Expected**: "Orders" count increases by 1 instantly
4. **Expected**: "Pending" count also updates

---

## 👜 Products Real-Time Tests (Admin)

### Test 9: Add Product (Admin)
1. Open `/admin` in Tab 1 (admin logged in)
2. Open `/collection` in Tab 2 (regular user or guest)
3. In Tab 1, add a new product
4. **Expected**: Tab 2 collection page shows new product instantly

### Test 10: Update Product
1. Admin Tab 1: Edit a product's price or name
2. Customer Tab 2: View that product in `/collection` or `/product/{id}`
3. **Expected**: Changes appear instantly

### Test 11: Delete Product
1. Admin Tab 1: Delete a product
2. Customer Tab 2: Product disappears from collection instantly

---

## 📍 Addresses Real-Time Tests

### Test 12: Add Address
1. Two tabs, same user
2. Tab 1: Go to `/dashboard/addresses` and add a new address
3. Tab 2: Same page
4. **Expected**: New address appears instantly

### Test 13: Delete Address
1. Tab 1: Delete an address
2. **Expected**: Tab 2 address list updates, address disappears

---

## 💰 Wallet Real-Time Tests

### Test 14: Add Funds
1. Two tabs, same user
2. Tab 1: Go to `/dashboard/wallet` and add funds (e.g., $50)
3. Tab 2: Same wallet page
4. **Expected**: 
   - Balance increases instantly
   - New transaction appears in history

### Test 15: Wallet Transaction
1. Tab 1: Add funds or use wallet for payment
2. **Expected**: Tab 2 transaction history updates instantly

---

## 📧 Inbox Real-Time Tests

### Test 16: New Message/Notification
1. Two tabs, same user
2. Tab 1: Admin creates an order status change
3. Tab 2: Go to `/dashboard/inbox`
4. **Expected**: New notification appears instantly

### Test 17: Mark as Read
1. Tab 1: Mark a message as read
2. **Expected**: Tab 2 message changes from bold to normal, badge updates

---

## 📊 Admin Dashboard Real-Time Tests

### Test 18: Order Status Change
1. Admin Tab 1: Change an order status from "pending" to "shipped"
2. Customer Tab 2: Go to `/dashboard/orders` or `/track-order`
3. **Expected**: Status updates instantly with animation

### Test 19: Admin Stats
1. Customer Tab 1: Place a new order
2. Admin Tab 2: View `/admin` dashboard overview
3. **Expected**: 
   - "Total Orders" count increases
   - "Pending Orders" increases
   - Revenue updates

---

## 🔍 Track Order Real-Time Tests

### Test 20: Track Order Status
1. Tab 1: Customer at `/track-order`, entered tracking number
2. Tab 2: Admin changes that order status
3. **Expected**: 
   - Tab 1 progress bar moves forward instantly
   - Status step animates and changes color
   - "Real-time tracking active" indicator shows green pulse

---

## 🛠️ How to Verify Real-Time is Working

Look for these indicators on each page:
- 🟢 **Green pulsing dot** + "Live updates active" or "Real-time tracking active"
- Check browser console for: `GoTrueClient` warning (harmless)
- No 400/500 errors in Network tab

---

## ⚠️ Common Issues

### If real-time doesn't work:
1. **Clear browser cache**: Ctrl+Shift+Delete, clear everything
2. **Hard refresh**: Ctrl+F5 on both tabs
3. **Check Network tab**: Look for websocket connection to `supabase.co`
4. **Check Console**: Should see subscription confirmations, not errors

### Expected Console Messages:
```
✅ Real-time subscription active
✅ Listening for changes on table: orders
```

### If you see errors:
```
❌ 400 Bad Request - Check database schema
❌ Connection failed - Check internet/Supabase status
❌ Subscription error - Refresh and try again
```

---

## 🎯 Critical Tests (Do These First)

1. **Test 7**: Cancel Order (most important)
2. **Test 1**: Add to Cart
3. **Test 6**: New Order Creation
4. **Test 14**: Add Wallet Funds
5. **Test 20**: Track Order Status

If these 5 work, everything else should work fine.

---

## 📋 Test Results Template

Copy this and fill in results:

```
✅ Test 1 (Add to Cart): PASS / FAIL
✅ Test 7 (Cancel Order): PASS / FAIL  
✅ Test 6 (New Order): PASS / FAIL
✅ Test 14 (Wallet): PASS / FAIL
✅ Test 20 (Track Order): PASS / FAIL

Notes:
- 
```

---

After testing, let me know which ones fail and I'll fix them.
