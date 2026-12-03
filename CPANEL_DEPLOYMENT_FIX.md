# cPanel Deployment Fix - MIME Type Error

## Error You're Getting
```
Failed to load module script: Expected a JavaScript module script 
but the server responded with a MIME type of "text/html"
```

**Cause:** Server is returning HTML (404 error pages) instead of JavaScript files.

---

## Solution: Correct Deployment Steps

### Step 1: Check Your Current Upload Location

The JS files are probably in the **wrong location** or **not extracted properly**.

**Check in cPanel File Manager:**
1. Go to your site root (usually `public_html`)
2. You should see these files **directly** in `public_html/`:
   - `index.html`
   - `admin.html`
   - `logo.png`
   - Folder: `assets/` (with all the .js files inside)
   - `.htaccess` (important!)

**❌ WRONG:**
```
public_html/
  └── dist/
      ├── index.html
      └── assets/
```

**✅ CORRECT:**
```
public_html/
  ├── index.html
  ├── admin.html
  ├── .htaccess
  ├── assets/
  │   ├── main-hPdRKp0t.js
  │   ├── react-vendor-DpDPKam-.js
  │   └── ...
  └── api/
```

---

### Step 2: Clear Everything First

**In cPanel File Manager:**
1. Go to `public_html`
2. **DELETE these if they exist:**
   - Old `index.html`
   - Old `admin.html`
   - Old `assets/` folder
   - Old `dist/` folder (if accidentally created)
3. **KEEP these:**
   - `api/` folder (PHP files)
   - `.env` file
   - `cgi-bin/` (if exists)

---

### Step 3: Upload Correctly

#### Option A: Upload Individual Files (Recommended)

1. **In your computer:** Go to `c:\Users\user\Documents\dmillion\Dmillions\dist\`
2. **Select ALL files inside dist:**
   - `index.html`
   - `admin.html`
   - `.htaccess`
   - `assets/` folder
   - `logo.png`
   - etc.
3. **Upload to cPanel:** Drag directly into `public_html/` root
4. **Result:** Files should be directly in `public_html/`, NOT in a `dist/` subfolder

#### Option B: Upload ZIP Then Extract Properly

1. **Create dist.zip** (right-click dist folder contents → compress)
2. **Upload dist.zip** to cPanel `public_html/`
3. **Right-click dist.zip** → Extract
4. **IMPORTANT:** When extracting, make sure files go to `public_html/` root, not `public_html/dist/`
5. **Delete dist.zip** after extraction

---

### Step 4: Verify .htaccess Exists

**In cPanel File Manager:**
1. Go to `public_html/`
2. Click **Settings** (top right) → Check "Show Hidden Files (dotfiles)"
3. You should see `.htaccess` file
4. If missing, create new file named `.htaccess` with this content:

```apache
<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /

  <FilesMatch "\.(js|mjs)$">
    Header set Content-Type "application/javascript"
  </FilesMatch>

  RewriteCond %{REQUEST_FILENAME} !-f
  RewriteCond %{REQUEST_FILENAME} !-d
  RewriteCond %{REQUEST_URI} !^/api/
  RewriteRule ^ index.html [L]
</IfModule>

<IfModule mod_mime.c>
  AddType application/javascript .js .mjs
  AddType text/css .css
  AddType image/webp .webp
</IfModule>

Options -Indexes
```

---

### Step 5: Verify File Structure

**Your public_html should look like this:**

```
public_html/
├── .htaccess                           ← MUST exist
├── .env                                ← Your existing file
├── index.html                          ← From dist
├── admin.html                          ← From dist
├── logo.png                            ← From dist
├── assets/
│   ├── main-hPdRKp0t.js               ← New build
│   ├── main-DHKsL2Zf.css
│   ├── react-vendor-DpDPKam-.js
│   ├── supabase-vendor-DlNZ_Rpy.js
│   ├── adminSupabase-Cu5Zs9pr.js
│   └── [other assets]
└── api/
    ├── create-checkout-session.php     ← Your existing
    ├── send-email.php                  ← Your existing
    └── [other PHP files]
```

---

### Step 6: Test

1. Clear browser cache: **Ctrl + Shift + R**
2. Go to: https://dmillionluxury.ca
3. Open browser console (F12)
4. Should NOT see MIME type errors
5. Site should load correctly

---

## Troubleshooting

### Still Getting MIME Errors?

**Check this URL directly:**
https://dmillionluxury.ca/assets/main-hPdRKp0t.js

**If you see HTML (404 page):**
- File is in wrong location
- Fix: Move files from `public_html/dist/` to `public_html/` directly

**If you see JavaScript code:**
- Files are correct
- Problem is .htaccess
- Fix: Re-upload .htaccess with correct MIME types

### .htaccess Not Working?

**In cPanel:**
1. Go to **Software** → **MultiPHP INI Editor**
2. Select your domain
3. No changes needed, just verify PHP is enabled

**Check if mod_rewrite is enabled:**
1. Create a file `info.php` in public_html:
   ```php
   <?php phpinfo(); ?>
   ```
2. Visit: https://dmillionluxury.ca/info.php
3. Search for "mod_rewrite" - should show "Loaded"
4. Delete `info.php` after checking

---

## Quick Fix Summary

1. ✅ Upload `.htaccess` to `public_html/` (created for you in dist folder)
2. ✅ Extract all files from dist **directly** into `public_html/` (not in a subfolder)
3. ✅ Verify `assets/main-hPdRKp0t.js` is in `public_html/assets/`
4. ✅ Clear browser cache and reload

**After this, the MIME type error should be gone and site will load!**
