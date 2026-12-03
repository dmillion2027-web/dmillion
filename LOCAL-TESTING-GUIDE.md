# Local Testing Guide

## How to Test Locally Before Uploading to cPanel

### Step 1: Start the Local Server

**Option A - Double Click:**
1. Find `start-local-test.bat` in the project folder
2. Double-click it to start the server
3. A command window will open showing the server status

**Option B - Command Line:**
1. Open Command Prompt in the project folder
2. Run: `npm run preview`

### Step 2: Open in Browser

The server will start at: **http://localhost:4173**

Open this URL in your browser to test the site locally.

---

## What You Can Test Locally

### ✅ Works Locally (Test These):
1. **UI/Design** - All pages, components, layouts
2. **Navigation** - Links, routing between pages
3. **Forms** - All form inputs, validation
4. **JavaScript Logic** - Calculations, animations
5. **Supabase Features**:
   - Login/Register
   - Add to Cart (real-time)
   - Add to Wishlist (real-time)
   - View Orders (real-time)
   - Dashboard all sections
   - Wallet balance display
   - Admin dashboard

### ⚠️ Might Not Work Locally:
1. **Emails** - PHP endpoint won't work (needs cPanel server)
2. **Stripe Payments** - May have CORS issues locally
3. **PHP APIs** - Any `.php` files in `public/api/` folder

---

## Testing Real-Time Features Locally

### Test 1: Cart Real-Time
1. Open **Tab 1**: http://localhost:4173
2. Open **Tab 2**: http://localhost:4173 (new tab, same browser)
3. Log in as the same user in both tabs
4. **Tab 1**: Add a product to cart
5. **Tab 2**: Check if cart count updates (top right corner)
6. **Expected**: Cart count should update instantly WITHOUT refreshing

### Test 2: Wishlist Real-Time
1. Two tabs, same user logged in
2. **Tab 1**: Click heart icon on a product
3. **Tab 2**: Check wishlist count in header
4. **Expected**: Count updates instantly

### Test 3: Orders Real-Time
1. Two tabs, same user logged in
2. **Tab 1**: Complete a checkout (use test Stripe card)
3. **Tab 2**: Go to `/dashboard/orders`
4. **Expected**: New order appears at the top instantly

### Test 4: Cancel Order Real-Time
1. **Tab 1**: Go to `/dashboard/orders` and cancel an order
2. **Tab 2**: Same orders page
3. **Expected**: Order status changes to "cancelled" with red badge instantly

### Test 5: Wallet Real-Time
1. Two tabs, same user logged in
2. **Tab 1**: Go to `/dashboard/wallet` and add funds
3. **Tab 2**: Same wallet page
4. **Expected**: 
   - Balance increases instantly
   - New transaction appears in history

---

## How to Check if Real-Time is Working

### Visual Indicators:
- Look for **green pulsing dot** + text like "Live updates active"
- Changes should happen within 1 second

### Browser Console:
1. Press `F12` to open Developer Tools
2. Click "Console" tab
3. Look for messages like:
   - ✅ `Subscription active`
   - ✅ `Listening for changes`
   - ❌ `400 Bad Request` (error - report this)
   - ❌ `Subscription failed` (error - report this)

### Network Tab:
1. Open Developer Tools (F12)
2. Click "Network" tab
3. Look for WebSocket connections to `supabase.co`
4. Should show `Status: 101 Switching Protocols` (means connected)

---

## Common Local Testing Issues

### Issue 1: Port Already in Use
**Error**: `Port 4173 is already in use`

**Fix**:
1. Close the previous server window
2. Or change port: `npm run preview -- --port 5000`

### Issue 2: Page Shows Old Version
**Fix**:
1. Stop the server (Ctrl+C)
2. Clear browser cache (Ctrl+Shift+Delete)
3. Rebuild: `npm run build`
4. Start server again: `npm run preview`

### Issue 3: Supabase Connection Failed
**Check**:
1. Make sure `.env` file exists in project root
2. Check if Supabase credentials are correct
3. Check your internet connection

### Issue 4: Real-Time Not Working
**Fix**:
1. Check browser console for errors
2. Make sure you're logged in
3. Try hard refresh (Ctrl+F5)
4. Clear browser cache completely

---

## Testing Checklist (5-10 Minutes)

**Quick Tests (Do These):**
- [ ] Home page loads
- [ ] Login works
- [ ] Collection page shows products
- [ ] Add to cart (real-time test with 2 tabs)
- [ ] Add to wishlist (real-time test)
- [ ] Dashboard loads all sections
- [ ] Wallet balance shows correctly
- [ ] Cancel order (real-time test)
- [ ] Check browser console for errors

**If All Pass**: Upload to cPanel ✅  
**If Any Fail**: Report which test failed and the error message

---

## Stop the Server

When you're done testing:
1. Go to the command window running the server
2. Press `Ctrl + C`
3. Type `Y` and press Enter to confirm

---

## After Local Testing

### If Everything Works:
1. Stop the local server
2. Upload `dist.zip` to cPanel
3. Extract and replace old files
4. Clear browser cache
5. Test on live site

### If Something Doesn't Work:
1. Note which test failed
2. Copy the error from console
3. Report it to me with:
   - Which test failed
   - Error message from console
   - What you expected vs what happened

---

## Quick Commands Reference

```bash
# Build the project
npm run build

# Start local test server
npm run preview

# Or use the batch file
start-local-test.bat

# Stop server
Ctrl + C
```

---

## URLs

- **Local Site**: http://localhost:4173
- **Admin Panel**: http://localhost:4173/admin
- **Dashboard**: http://localhost:4173/dashboard
- **Orders**: http://localhost:4173/dashboard/orders
- **Wallet**: http://localhost:4173/dashboard/wallet

---

**Note**: The local server runs the PRODUCTION build (from `dist` folder), not the development version. This means it's testing the exact same code that will run on cPanel.
