# 🔧 DMILLION EMAIL FIX - COMPLETE GUIDE

## 🎯 Problem
Order confirmation emails fail with **"Method not allowed"** error because:
- The `send-email-resend.php` file on cPanel is outdated
- Missing `.env` file with RESEND_API_KEY
- PHP endpoint returns 500 error

## ✅ Solution
Upload 2 PHP files and verify .env configuration

---

## 📁 FILES TO UPLOAD

### File 1: `email-diagnostic.php`
**Location on your computer:**
```
c:\Users\user\Documents\dmillion\Dmillions\public\api\email-diagnostic.php
```

**Upload to cPanel:**
```
public_html/api/email-diagnostic.php
```

**Purpose:** Diagnostic tool that checks your email system configuration

### File 2: `send-email-resend.php`  
**Location on your computer:**
```
c:\Users\user\Documents\dmillion\Dmillions\public\api\send-email-resend.php
```

**Upload to cPanel:**
```
public_html/api/send-email-resend.php
```

**Purpose:** Updated email sending endpoint with proper CORS and error handling

---

## 📝 STEP-BY-STEP INSTRUCTIONS

### Step 1: Upload Diagnostic Tool (2 minutes)
1. Log into cPanel
2. Open **File Manager**
3. Navigate to: `public_html/api/`
4. Click **Upload**
5. Select: `c:\Users\user\Documents\dmillion\Dmillions\public\api\email-diagnostic.php`
6. Click **Upload** and wait for completion

### Step 2: Run Diagnostic (1 minute)
1. Open browser
2. Visit: **https://dmillionluxury.ca/api/email-diagnostic.php**
3. Read the diagnostic results - it will tell you exactly what's wrong

### Step 3: Fix Based on Diagnostic Results

#### If diagnostic says: ".env file not found" or "RESEND_API_KEY not found"
1. In cPanel File Manager, go to: `public_html/`
2. Check if `.env` file exists
   - **If YES:** Click to edit it
   - **If NO:** Click "New File" and name it `.env`
3. Add this EXACT line to the file:
   ```
   RESEND_API_KEY=re_Fh8kRbL5_7vutm3X78DT3n7TteQcQvM7Z
   ```
4. Save the file
5. Refresh the diagnostic page

#### If diagnostic says: "send-email-resend.php missing" or "old version"
1. In cPanel File Manager, go to: `public_html/api/`
2. If `send-email-resend.php` exists, **delete it**
3. Click **Upload**
4. Select: `c:\Users\user\Documents\dmillion\Dmillions\public\api\send-email-resend.php`
5. Upload and wait for completion
6. Refresh the diagnostic page

### Step 4: Test Email System (1 minute)
1. Go back to: **https://dmillionluxury.ca/api/email-diagnostic.php**
2. All checks should now show **green ✓**
3. Click **"Send Test Email"** button
4. Check your email: **dmillion2027@gmail.com**
5. You should receive a test email from DMILLION

### Step 5: Test Real Checkout
1. Go to: **https://dmillionluxury.ca/checkout**
2. Add an item to cart
3. Complete checkout with either:
   - Wallet payment (if you have balance)
   - Stripe test card: `4242 4242 4242 4242`
4. Check email for order confirmation

---

## 🚨 TROUBLESHOOTING

### Error: "404 Not Found" on diagnostic page
**Cause:** File not uploaded correctly  
**Fix:** Re-upload `email-diagnostic.php` to `public_html/api/` folder

### Error: "cURL disabled"  
**Cause:** PHP cURL extension not enabled  
**Fix:** Contact your hosting provider to enable cURL

### Error: "Method not allowed" still appearing
**Cause:** Old `send-email-resend.php` file still being used  
**Fix:** 
1. Delete `public_html/api/send-email-resend.php` completely
2. Re-upload the new version
3. Clear browser cache (Ctrl+Shift+Delete)

### Error: Test email not arriving
**Cause 1:** Wrong API key  
**Fix:** Verify `.env` has: `RESEND_API_KEY=re_Fh8kRbL5_7vutm3X78DT3n7TteQcQvM7Z`

**Cause 2:** Spam folder  
**Fix:** Check spam/junk folder in dmillion2027@gmail.com

### Error: "403 Forbidden" on PHP files
**Cause:** Wrong file permissions  
**Fix:** Right-click file → Change Permissions → Set to **644**

---

## ✅ SUCCESS CHECKLIST

- [ ] `email-diagnostic.php` uploaded to `public_html/api/`
- [ ] Diagnostic page loads at dmillionluxury.ca/api/email-diagnostic.php
- [ ] All diagnostic checks show green ✓
- [ ] `.env` file exists with correct RESEND_API_KEY
- [ ] `send-email-resend.php` uploaded (shows 6-7KB file size)
- [ ] Test email button sends successfully
- [ ] Test email received at dmillion2027@gmail.com
- [ ] Real checkout order sends confirmation email

---

## 🎁 WHAT'S BEEN FIXED

### Updated `send-email-resend.php` includes:
- ✅ Proper CORS headers for cross-origin requests
- ✅ OPTIONS preflight request handling
- ✅ Better error messages (shows what method was received)
- ✅ Reads RESEND_API_KEY from .env file
- ✅ Beautiful HTML email template
- ✅ Sends from: `orders@dmillionluxury.ca` (verified domain)

### New `email-diagnostic.php` features:
- ✅ Checks PHP version and cURL support
- ✅ Verifies .env file location and content
- ✅ Checks send-email-resend.php exists and is up-to-date
- ✅ One-click test email sending
- ✅ Clear fix instructions for each issue
- ✅ Shows masked API key for security

---

## 📧 RESEND CONFIGURATION (Already Done)

✅ Domain: `dmillionluxury.ca` - **VERIFIED**  
✅ DNS Records: Added and propagated  
✅ Sender Email: `orders@dmillionluxury.ca`  
✅ API Key: `re_Fh8kRbL5_7vutm3X78DT3n7TteQcQvM7Z`

---

## 🔗 QUICK ACCESS LINKS

After upload, use these URLs:

1. **Diagnostic Tool:**  
   https://dmillionluxury.ca/api/email-diagnostic.php

2. **Send Test Email:**  
   https://dmillionluxury.ca/api/email-diagnostic.php?action=test&email=dmillion2027@gmail.com

3. **Test Checkout:**  
   https://dmillionluxury.ca/checkout

---

## 💡 OPTIONAL: Upload New Frontend Build

If you want the absolute latest build with all fixes:

1. Use the existing: `c:\Users\user\Documents\dmillion\Dmillions\dist-latest.zip` (if it exists)
2. OR manually copy the `dist` folder contents to `public_html/`
3. Make sure to overwrite all files
4. Clear browser cache after upload

**Note:** The current live site already has working wallet and checkout. The email fix only requires the 2 PHP files above.

---

## 📞 SUPPORT

If you still see errors after following this guide:
1. Take a screenshot of the diagnostic page
2. Take a screenshot of the error in browser console (F12)
3. Check cPanel Error Logs (cPanel → Errors)

---

**Last Updated:** Jan 2025  
**Files Version:** send-email-resend.php v2 (with CORS + better errors)
