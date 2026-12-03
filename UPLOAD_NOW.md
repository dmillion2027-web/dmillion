# UPLOAD INSTRUCTIONS - FIXED BUILD READY

## Changes Made
✅ **Removed cancel order button** from My Orders page
✅ **Wallet fix included** (balance updates immediately after Stripe payment)
✅ **.htaccess created** (fixes MIME type errors)

## Build Info
- **Main JS:** `main-C1X2ghGF.js`
- **Location:** `dist/` folder
- **Includes:** `.htaccess` file (fixes your MIME error)

---

## HOW TO UPLOAD (3 Steps)

### Step 1: Create ZIP (On Your Computer)

1. Open: `c:\Users\user\Documents\dmillion\Dmillions\dist`
2. Press **Ctrl + A** (select all files)
3. Right-click → **Send to → Compressed (zipped) folder**
4. Name it: `dist.zip`
5. Move `dist.zip` to parent folder: `c:\Users\user\Documents\dmillion\Dmillions\`

**IMPORTANT:** Make sure you selected **ALL files including .htaccess**
- In File Explorer → View → Check "Hidden items" to see .htaccess

---

### Step 2: Upload to cPanel

1. **Login to cPanel** → File Manager
2. **Go to:** `public_html/`
3. **DELETE old files:**
   - Old `index.html`
   - Old `admin.html`
   - Old `assets/` folder
   - **KEEP:** `api/` folder and `.env` file
4. **Upload:** `dist.zip` to `public_html/`
5. **Right-click dist.zip** → Extract
6. **Extract to:** `public_html/` (NOT `public_html/dist/`)
7. **Delete** `dist.zip` after extraction

---

### Step 3: Verify Structure

Your `public_html/` should look like:

```
public_html/
├── .htaccess              ← NEW (fixes MIME errors)
├── .env                   ← Existing
├── index.html             ← NEW (references main-C1X2ghGF.js)
├── admin.html             ← NEW
├── logo.png
├── assets/
│   ├── main-C1X2ghGF.js  ← NEW BUILD
│   ├── main-DHKsL2Zf.css
│   ├── react-vendor-CDaM45aE.js
│   ├── adminSupabase-CFHgMGjf.js
│   └── [other assets]
└── api/                   ← Keep existing
    └── [PHP files]
```

---

## Test After Upload

1. Clear browser cache: **Ctrl + Shift + R**
2. Go to: https://dmillionluxury.ca
3. **Should NOT see:** MIME type errors
4. **Go to:** Dashboard → My Orders
5. **Should NOT see:** Cancel Order button
6. **Go to:** Dashboard → Wallet
7. **Test wallet:** Add funds via Stripe (card: 4242 4242 4242 4242)
8. **Balance should update immediately** after payment

---

## IMPORTANT: .htaccess MUST Be Uploaded

The `.htaccess` file fixes your MIME type error. If you don't see it in `dist/`:

1. File Explorer → View → Check "Hidden items"
2. You'll see `.htaccess` file
3. Include it when creating the zip

Or manually create it in cPanel:
1. File Manager → public_html/
2. Click "+ File"
3. Name: `.htaccess`
4. Paste content from: `c:\Users\user\Documents\dmillion\Dmillions\.htaccess`

---

## If MIME Error Still Appears

Your cPanel file structure is wrong. The error means:
- Files are in `public_html/dist/` instead of `public_html/`
- Or `.htaccess` wasn't uploaded

Fix:
1. Move everything from `public_html/dist/` to `public_html/`
2. Delete empty `dist/` folder
3. Verify `.htaccess` exists in `public_html/`

---

**ZIP THE DIST FOLDER → UPLOAD TO CPANEL → EXTRACT TO public_html/ → DONE**
