# Groq AI Support Setup Guide

## Quick Start (5 minutes)

### Step 1: Get Your Groq API Key
1. Go to **https://console.groq.com**
2. Click "Sign Up" (or "Sign In" if you have an account)
3. Complete the signup
4. Go to **API Keys** section
5. Click **"Create API Key"**
6. Give it a name (e.g., "Dmillion Support")
7. Copy the key (starts with `gsk_`)

### Step 2: Add to Your Project
1. Open `.env` file in your project
2. Find this line:
   ```
   VITE_GROQ_API_KEY=gsk_YOUR_GROQ_API_KEY_HERE
   ```
3. Replace `YOUR_GROQ_API_KEY_HERE` with your actual key
4. Save the file
5. Restart your dev server: `npm run dev`

### Step 3: Set Up Database (Supabase)
1. Go to your **Supabase Dashboard**
2. Click **SQL Editor**
3. Click **New Query**
4. Copy & paste all code from: `src/lib/supportSchema.sql`
5. Click **Run**
6. Wait for success message

### Step 4: Enable Real-time (Optional but Recommended)
1. In Supabase, go to **Tables**
2. Find `support_conversations` table
3. Click the three dots menu → **Enable Realtime**
4. Find `support_messages` table
5. Click the three dots menu → **Enable Realtime**

## Done! 🎉

Your support system is now live:
- **Customers** see a chat icon (bottom right) → Click to chat
- **Admins** see a "Support" tab in the dashboard

## Testing

### Test Customer Chat
1. Log in as a customer
2. Look for chat icon in bottom right
3. Type a test message
4. AI should respond within 2 seconds

### Test Admin Dashboard
1. Go to Admin Dashboard (admin login required)
2. Click **Support** tab
3. See all support conversations
4. Click one to see messages
5. Click **Take Over** to respond as admin

## Groq API Limits (Free Tier)

- **Rate**: 30 requests/minute
- **Cost**: FREE
- **Models available**: 
  - Mixtral 8x7b (fastest)
  - Llama 2 70b (better quality)
- **No credit card required**

## What Happens During a Conversation

1. Customer sends message
2. Message saved to database
3. Groq API called with message
4. AI response returned (usually < 100ms)
5. Response saved to database
6. Admin sees conversation in dashboard
7. Admin can "Take Over" to respond directly
8. AI is marked as handled, Admin takes over
9. Admin responds, customer sees message immediately

## File Structure

```
src/
├── components/
│   └── support/
│       ├── SupportChat.jsx      ← Customer chat widget
│       └── README.md            ← Full documentation
├── admin/
│   └── pages/
│       └── AdminSupport.jsx     ← Admin dashboard
├── lib/
│   └── supportSchema.sql        ← Database schema
└── App.jsx                      ← Chat widget added here
```

## Environment Variable

Your `.env` should have:
```
VITE_GROQ_API_KEY=gsk_xxxxxxxxxxxxx
```

## Troubleshooting

### Chat widget doesn't appear
- Make sure you're **logged in** as a customer
- Check browser console (F12) for errors
- Verify `.env` has VITE_GROQ_API_KEY set
- Restart dev server

### AI doesn't respond
- Check `.env` - API key should start with `gsk_`
- Check browser Network tab → look for Groq API calls
- Look for error messages in Network response
- Verify you're within rate limits (30/min)

### Admin can't see conversations
- Make sure database tables exist (run SQL from Step 3)
- Check admin is logged in with correct email
- Verify RLS policies are set up

### Database errors
- Make sure you ran the SQL from `supportSchema.sql`
- Check Supabase SQL response for error messages
- Try running individual statements instead of all at once

## Next Steps

1. **Build chat history**: Add filters to see past conversations
2. **Add notifications**: Email when new support ticket arrives
3. **Add canned responses**: Quick templates for common questions
4. **Analytics**: Track response times, satisfaction ratings
5. **Multi-language**: Support customers in multiple languages

## Support

- **Groq Docs**: https://console.groq.com/docs
- **Supabase Docs**: https://supabase.com/docs
- **Project Issues**: Check GitHub issues

## What's Included

✅ Real-time AI chat widget
✅ Admin support dashboard
✅ Conversation handoff (AI → Admin)
✅ Message history
✅ Supabase integration
✅ Free tier (no cost)
✅ Mobile responsive

Enjoy! 🚀
