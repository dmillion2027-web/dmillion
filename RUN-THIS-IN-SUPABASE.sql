-- ⚠️ COPY THIS ENTIRE FILE AND RUN IT IN SUPABASE SQL EDITOR ⚠️
-- Go to: https://app.supabase.com → Your Project → SQL Editor → New Query
-- Paste this entire script and click RUN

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

-- Drop existing policies if they exist (to avoid errors on re-run)
DROP POLICY IF EXISTS "allow_all_select" ON support_conversations;
DROP POLICY IF EXISTS "allow_all_insert" ON support_conversations;
DROP POLICY IF EXISTS "allow_all_update" ON support_conversations;
DROP POLICY IF EXISTS "allow_all_messages_select" ON support_messages;
DROP POLICY IF EXISTS "allow_all_messages_insert" ON support_messages;

-- Create policies to allow everyone to access
CREATE POLICY "allow_all_select" ON support_conversations FOR SELECT USING (true);
CREATE POLICY "allow_all_insert" ON support_conversations FOR INSERT WITH CHECK (true);
CREATE POLICY "allow_all_update" ON support_conversations FOR UPDATE USING (true) WITH CHECK (true);

CREATE POLICY "allow_all_messages_select" ON support_messages FOR SELECT USING (true);
CREATE POLICY "allow_all_messages_insert" ON support_messages FOR INSERT WITH CHECK (true);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_support_conversations_user_id ON support_conversations(user_id);
CREATE INDEX IF NOT EXISTS idx_support_conversations_status ON support_conversations(status);
CREATE INDEX IF NOT EXISTS idx_support_messages_conversation_id ON support_messages(conversation_id);

-- Success!
SELECT 'AI Support tables created successfully! ✅' as status;
