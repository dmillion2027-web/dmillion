# AI Support Chat System

## Overview
This is a real-time AI support chatbot system using Groq API for instant responses, with seamless handoff to human admins.

## Features

### For Customers
- 💬 Real-time AI support chat
- 🤖 Instant responses powered by Groq
- 👨‍💼 Automatic handoff to admin when needed
- 📱 Mobile-friendly chat widget
- 💾 Conversation history

### For Admins
- 📊 Support Dashboard showing all conversations
- 👥 View all active & resolved support tickets
- 💬 Jump into conversations to take over from AI
- ✅ Mark conversations as resolved
- 🔄 Real-time conversation updates

## Setup Instructions

### 1. Get Your Groq API Key

1. Go to https://console.groq.com
2. Sign up for a free account
3. Navigate to API Keys
4. Create a new API key
5. Copy the key (starts with `gsk_`)

### 2. Add to Environment Variables

Update your `.env` file:
```
VITE_GROQ_API_KEY=gsk_your_key_here
```

### 3. Set up Supabase Tables

Run the SQL from `src/lib/supportSchema.sql` in your Supabase SQL editor:
- `support_conversations` - Stores chat sessions
- `support_messages` - Stores individual messages

### 4. Enable Real-time Updates (Optional)

In Supabase, enable Realtime for:
- `support_conversations` table
- `support_messages` table

## Architecture

### User Flow
```
Customer Opens Chat
    ↓
AI Assistant Responds (Groq)
    ↓
Chat appears in Admin Dashboard
    ↓
Admin can "Take Over" conversation
    ↓
AI steps out, Admin responds directly
    ↓
Conversation marked as Resolved
```

### Tech Stack
- **Frontend Chat**: React + Framer Motion
- **Admin Dashboard**: React + Tailwind CSS
- **AI Model**: Groq API (Mixtral 8x7b)
- **Database**: Supabase PostgreSQL
- **Real-time**: Supabase Realtime subscriptions

## API Integration

### Groq Endpoint
```
POST https://api.groq.com/openai/v1/chat/completions
```

**Model**: `mixtral-8x7b-32768` (free tier)
**Speed**: < 100ms response time
**Free Tier**: 30 requests per minute

### Response Format
```json
{
  "choices": [
    {
      "message": {
        "content": "AI response text here"
      }
    }
  ]
}
```

## Database Schema

### support_conversations
```sql
- id (UUID, primary key)
- user_id (UUID, foreign key to auth.users)
- user_name (TEXT)
- status (TEXT: 'active', 'closed', 'resolved')
- handled_by_ai (BOOLEAN)
- admin_id (UUID, foreign key to admin user)
- created_at (TIMESTAMP)
- updated_at (TIMESTAMP)
- resolved_at (TIMESTAMP)
```

### support_messages
```sql
- id (UUID, primary key)
- conversation_id (UUID, foreign key)
- sender_role (TEXT: 'user', 'assistant', 'admin')
- content (TEXT)
- timestamp (TIMESTAMP)
```

## Component Files

### Customer-Facing
- `src/components/support/SupportChat.jsx` - Main chat widget

### Admin
- `src/admin/pages/AdminSupport.jsx` - Admin dashboard for support

### Database
- `src/lib/supportSchema.sql` - SQL schema setup

## Customization

### Change AI Model
In `SupportChat.jsx`, line ~90:
```javascript
model: 'mixtral-8x7b-32768', // Change this
```

Available Groq models:
- `mixtral-8x7b-32768` (fastest)
- `llama2-70b-4096` (better quality)

### Change AI Personality
In `SupportChat.jsx`, line ~115 (system prompt):
```javascript
content: `You are a helpful customer support assistant...`
```

### Styling
All components use Tailwind CSS. Customize colors in:
- `SupportChat.jsx` - Customer chat colors
- `AdminSupport.jsx` - Admin dashboard colors

## Usage

### For Customers
1. Navigate to any page while logged in
2. Click the message icon (bottom right)
3. Type your question
4. AI responds instantly
5. If admin takes over, they'll continue the conversation

### For Admins
1. Go to Admin Dashboard → Support tab
2. See all active conversations
3. Click a conversation to view messages
4. Click "Take Over" to respond as admin
5. Click "Close" to mark as resolved

## Pricing

### Free Tier (Groq)
- 30 requests/minute
- Unlimited conversations
- No credit card required

### Cost Estimation
- Average chat: 2-3 API calls
- Monthly: ~1,000 chats = 2,000-3,000 API calls
- **Cost: FREE** (stays within free tier)

## Troubleshooting

### "Invalid API Key"
- Check VITE_GROQ_API_KEY in .env
- Ensure it starts with `gsk_`
- Restart dev server after adding key

### No messages from AI
- Check browser console for errors
- Verify Groq API key is valid
- Check network tab for API response

### Admin can't see conversations
- Ensure Supabase RLS policies are set up
- Check admin is logged in with correct email
- Verify real-time subscriptions are enabled

## Future Enhancements

- [ ] Sentiment analysis to escalate upset customers
- [ ] Conversation templates/knowledge base
- [ ] Email notifications for new support tickets
- [ ] Conversation search and analytics
- [ ] Multi-language support
- [ ] File/image sharing in chat

## Support

For issues or questions, check:
1. Groq API documentation: https://console.groq.com/docs
2. Supabase docs: https://supabase.com/docs
3. Project README.md
