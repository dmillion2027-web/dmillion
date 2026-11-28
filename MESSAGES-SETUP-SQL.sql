-- SQL to run in Supabase SQL Editor to create messaging system

-- 1. Create messages table
CREATE TABLE IF NOT EXISTS messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  order_id UUID REFERENCES orders(id) ON DELETE SET NULL,
  subject VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  type VARCHAR(50) NOT NULL CHECK (type IN ('order_confirmation', 'order_update', 'refund', 'support', 'promotion', 'system')),
  status VARCHAR(50) DEFAULT 'unread' CHECK (status IN ('unread', 'read', 'archived')),
  metadata JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  read_at TIMESTAMP WITH TIME ZONE
);

-- 2. Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_messages_user_id ON messages(user_id);
CREATE INDEX IF NOT EXISTS idx_messages_order_id ON messages(order_id);
CREATE INDEX IF NOT EXISTS idx_messages_status ON messages(status);
CREATE INDEX IF NOT EXISTS idx_messages_type ON messages(type);
CREATE INDEX IF NOT EXISTS idx_messages_created_at ON messages(created_at DESC);

-- 3. Enable Row Level Security (RLS)
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

-- 4. Create RLS policies
CREATE POLICY "Users can view their own messages"
  ON messages FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own messages"
  ON messages FOR UPDATE
  USING (auth.uid() = user_id);

-- 5. Create function to send message to user
CREATE OR REPLACE FUNCTION send_user_message(
  p_user_id UUID,
  p_subject VARCHAR(255),
  p_message TEXT,
  p_type VARCHAR(50),
  p_order_id UUID DEFAULT NULL,
  p_metadata JSONB DEFAULT NULL
)
RETURNS UUID AS $$
DECLARE
  v_message_id UUID;
BEGIN
  INSERT INTO messages (user_id, subject, message, type, order_id, metadata, status)
  VALUES (p_user_id, p_subject, p_message, p_type, p_order_id, p_metadata, 'unread')
  RETURNING id INTO v_message_id;

  RETURN v_message_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 6. Create trigger to send order confirmation message
CREATE OR REPLACE FUNCTION send_order_confirmation_message()
RETURNS TRIGGER AS $$
BEGIN
  -- Send order confirmation message
  PERFORM send_user_message(
    NEW.user_id,
    'Order Confirmation - ' || NEW.tracking_number,
    'Thank you for your order! Your order #' || NEW.tracking_number || ' has been received and is being processed. Total: $' || NEW.total_amount::TEXT || '. We''ll notify you when it ships.',
    'order_confirmation',
    NEW.id,
    jsonb_build_object('tracking_number', NEW.tracking_number, 'total', NEW.total_amount)
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS send_order_confirmation ON orders;
CREATE TRIGGER send_order_confirmation
  AFTER INSERT ON orders
  FOR EACH ROW
  EXECUTE FUNCTION send_order_confirmation_message();

-- 7. Create trigger to send order status update message
CREATE OR REPLACE FUNCTION send_order_status_message()
RETURNS TRIGGER AS $$
BEGIN
  -- Only send if status changed
  IF OLD.status IS DISTINCT FROM NEW.status THEN
    PERFORM send_user_message(
      NEW.user_id,
      'Order Status Update - ' || NEW.tracking_number,
      'Your order #' || NEW.tracking_number || ' status has been updated to: ' || UPPER(NEW.status) || '. ' ||
      CASE NEW.status
        WHEN 'processing' THEN 'We''re preparing your order for shipment.'
        WHEN 'shipped' THEN 'Your order is on its way! You can track your package with the tracking number.'
        WHEN 'delivered' THEN 'Your order has been delivered! We hope you love it.'
        WHEN 'cancelled' THEN 'Your order has been cancelled. If you paid with wallet, the refund has been processed.'
        ELSE 'Check your order details for more information.'
      END,
      'order_update',
      NEW.id,
      jsonb_build_object('tracking_number', NEW.tracking_number, 'old_status', OLD.status, 'new_status', NEW.status)
    );
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS send_order_status_update ON orders;
CREATE TRIGGER send_order_status_update
  AFTER UPDATE ON orders
  FOR EACH ROW
  EXECUTE FUNCTION send_order_status_message();

-- 8. Create trigger to send refund message when wallet refund happens
CREATE OR REPLACE FUNCTION send_refund_message()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.type = 'refund' THEN
    PERFORM send_user_message(
      NEW.user_id,
      'Refund Processed - $' || ABS(NEW.amount)::TEXT,
      'A refund of $' || ABS(NEW.amount)::TEXT || ' has been added to your wallet. ' || COALESCE(NEW.description, ''),
      'refund',
      NULL,
      jsonb_build_object('amount', NEW.amount, 'reference_id', NEW.reference_id)
    );
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS send_refund_notification ON wallet_transactions;
CREATE TRIGGER send_refund_notification
  AFTER INSERT ON wallet_transactions
  FOR EACH ROW
  EXECUTE FUNCTION send_refund_message();

-- 9. Send welcome message to existing users (run once)
INSERT INTO messages (user_id, subject, message, type, status)
SELECT 
  id,
  'Welcome to DMILLION Inbox',
  'Welcome to DMILLION Luxury Fashion! This is your personal inbox where you''ll receive order confirmations, shipping updates, refund notifications, and exclusive offers. Stay connected with us for a seamless shopping experience.',
  'system',
  'unread'
FROM auth.users
WHERE id NOT IN (
  SELECT DISTINCT user_id FROM messages WHERE type = 'system' AND subject LIKE 'Welcome%'
);

COMMENT ON TABLE messages IS 'User inbox messages for order updates and notifications';
COMMENT ON FUNCTION send_user_message IS 'Send a message to a user inbox';
