# ⚠️ IMPORTANT: Database Setup Required

Your Groq AI chat system needs **ONE STEP** to work:

## Run This SQL in Supabase

1. **Go to your Supabase Project** → https://app.supabase.com
2. **Click SQL Editor** (left sidebar)
3. **Click "New Query"**
4. **Copy-paste ALL of this SQL:**

```sql
-- Create support_conversations table
CREATE TABLE IF NOT EXISTS support_conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL,
  user_name TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active',
  handled_by_ai BOOLEAN DEFAULT true,
  admin_id UUID,
  created_at TIMESTAMP DEFAULT now(),
  updated_at TIMESTAMP DEFAULT now(),
  resolved_at TIMESTAMP
);

-- Create support_messages table
CREATE TABLE IF NOT EXISTS support_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID NOT NULL REFERENCES support_conversations(id) ON DELETE CASCADE,
  sender_role TEXT NOT NULL,
  content TEXT NOT NULL,
  timestamp TIMESTAMP DEFAULT now()
);

-- Enable RLS (Row Level Security)
ALTER TABLE support_conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE support_messages ENABLE ROW LEVEL SECURITY;

-- Create policies to allow everyone to access
CREATE POLICY "allow_all_select" ON support_conversations FOR SELECT USING (true);
CREATE POLICY "allow_all_insert" ON support_conversations FOR INSERT WITH CHECK (true);
CREATE POLICY "allow_all_update" ON support_conversations FOR UPDATE USING (true) WITH CHECK (true);

CREATE POLICY "allow_all_messages_select" ON support_messages FOR SELECT USING (true);
CREATE POLICY "allow_all_messages_insert" ON support_messages FOR INSERT WITH CHECK (true);

-- Create indexes
CREATE INDEX idx_support_conversations_user_id ON support_conversations(user_id);
CREATE INDEX idx_support_conversations_status ON support_conversations(status);
CREATE INDEX idx_support_messages_conversation_id ON support_messages(conversation_id);
```

5. **Click RUN** (blue button, top right)
6. **Wait for success message** ✅

## That's it!

Now the chat widget will work! 🎉

### If you get an error:
- **"Already exists"** → Tables are already created, that's fine!
- **"Permission denied"** → Make sure you're logged in as project owner
- **Other error** → Run each CREATE statement separately

## Test It

1. Go to your website homepage
2. Look for small **message circle** (bottom-right) 💬
3. Click it
4. Type a question
5. AI should respond! 🤖

## Troubleshooting

| Problem | Solution |
|---------|----------|
| Chat doesn't appear | Reload page, check console for errors |
| AI doesn't respond | Check database tables exist in Supabase |
| "404 Not Found" error | Run the SQL above to create tables |
| "400 Bad Request" | Make sure Groq API key is correct in .env |

**Once you run this SQL, everything will work!** ✨
