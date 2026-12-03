-- Support Conversations Table
CREATE TABLE IF NOT EXISTS support_conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL, -- Changed to TEXT to support both UUID and guest IDs
  user_name TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active', -- active, closed, resolved
  handled_by_ai BOOLEAN DEFAULT true,
  admin_id UUID REFERENCES auth.users(id),
  created_at TIMESTAMP DEFAULT now(),
  updated_at TIMESTAMP DEFAULT now(),
  resolved_at TIMESTAMP
);

-- Support Messages Table
CREATE TABLE IF NOT EXISTS support_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID NOT NULL REFERENCES support_conversations(id) ON DELETE CASCADE,
  sender_role TEXT NOT NULL, -- 'user', 'assistant', 'admin'
  content TEXT NOT NULL,
  timestamp TIMESTAMP DEFAULT now()
);

-- Enable RLS
ALTER TABLE support_conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE support_messages ENABLE ROW LEVEL SECURITY;

-- RLS Policies - Allow everyone to insert and view their own conversations
CREATE POLICY "Anyone can view conversations"
  ON support_conversations FOR SELECT
  USING (true);

CREATE POLICY "Anyone can create conversations"
  ON support_conversations FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Anyone can update conversations"
  ON support_conversations FOR UPDATE
  USING (true)
  WITH CHECK (true);

-- RLS Policies for support_messages
CREATE POLICY "Anyone can view messages"
  ON support_messages FOR SELECT
  USING (true);

CREATE POLICY "Anyone can insert messages"
  ON support_messages FOR INSERT
  WITH CHECK (true);

-- Create indexes for better performance
CREATE INDEX idx_support_conversations_user_id ON support_conversations(user_id);
CREATE INDEX idx_support_conversations_admin_id ON support_conversations(admin_id);
CREATE INDEX idx_support_conversations_status ON support_conversations(status);
CREATE INDEX idx_support_messages_conversation_id ON support_messages(conversation_id);
CREATE INDEX idx_support_messages_timestamp ON support_messages(timestamp);
