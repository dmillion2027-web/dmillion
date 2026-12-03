import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Send, MessageSquare, User, Clock } from 'lucide-react';
import { adminSupabase } from '../lib/adminSupabase';

export function AdminSupport({ adminUser }) {
  const [conversations, setConversations] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [replyInput, setReplyInput] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchConversations();
    // Poll for new conversations every 5 seconds
    const interval = setInterval(fetchConversations, 5000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (selectedConversation) {
      fetchMessages(selectedConversation.id);
      // Poll for new messages every 3 seconds
      const interval = setInterval(() => fetchMessages(selectedConversation.id), 3000);
      return () => clearInterval(interval);
    }
  }, [selectedConversation]);

  const fetchConversations = async () => {
    try {
      const { data, error } = await adminSupabase
        .from('support_conversations')
        .select('*')
        .order('updated_at', { ascending: false });

      if (error) throw error;
      setConversations(data || []);
    } catch (err) {
      console.error('Error fetching conversations:', err);
    }
  };

  const fetchMessages = async (conversationId) => {
    try {
      const { data, error } = await adminSupabase
        .from('support_messages')
        .select('*')
        .eq('conversation_id', conversationId)
        .order('timestamp', { ascending: true });

      if (error) throw error;
      setMessages(data || []);
    } catch (err) {
      console.error('Error fetching messages:', err);
    }
  };

  const handleTakeover = async (conversationId) => {
    try {
      const { error } = await adminSupabase
        .from('support_conversations')
        .update({
          handled_by_ai: false,
          admin_id: adminUser.id,
          updated_at: new Date(),
        })
        .eq('id', conversationId);

      if (error) throw error;
      setSelectedConversation((prev) => ({
        ...prev,
        handled_by_ai: false,
        admin_id: adminUser.id,
      }));
      fetchConversations();
    } catch (err) {
      console.error('Error taking over:', err);
    }
  };

  const handleSendReply = async (e) => {
    e.preventDefault();
    if (!replyInput.trim() || !selectedConversation) return;

    setLoading(true);
    try {
      const { error } = await adminSupabase.from('support_messages').insert([
        {
          conversation_id: selectedConversation.id,
          sender_role: 'admin',
          content: replyInput,
          timestamp: new Date(),
        },
      ]);

      if (error) throw error;
      setReplyInput('');
      await fetchMessages(selectedConversation.id);
    } catch (err) {
      console.error('Error sending reply:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCloseConversation = async (conversationId) => {
    try {
      const { error } = await adminSupabase
        .from('support_conversations')
        .update({
          status: 'resolved',
          resolved_at: new Date(),
        })
        .eq('id', conversationId);

      if (error) throw error;
      setSelectedConversation(null);
      fetchConversations();
    } catch (err) {
      console.error('Error closing conversation:', err);
    }
  };

  return (
    <div className="p-6 h-screen flex gap-6 bg-gray-50">
      {/* Conversations List */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className="w-80 bg-white rounded-2xl shadow-lg p-4 overflow-y-auto"
      >
        <h2 className="text-2xl font-serif mb-4">Support Conversations</h2>
        <div className="space-y-2">
          {conversations.map((conv) => (
            <motion.button
              key={conv.id}
              whileHover={{ x: 4 }}
              onClick={() => setSelectedConversation(conv)}
              className={`w-full text-left p-4 rounded-xl transition-colors ${
                selectedConversation?.id === conv.id
                  ? 'bg-[#3d2415] text-white'
                  : 'bg-gray-100 hover:bg-gray-200'
              }`}
            >
              <div className="flex items-center gap-2 mb-1">
                <User className="w-4 h-4" />
                <p className="font-semibold">{conv.user_name}</p>
              </div>
              <div className="flex items-center gap-2 text-xs opacity-70">
                <MessageSquare className="w-3 h-3" />
                <span>
                  {conv.handled_by_ai ? '🤖 AI' : '👨‍💼 Admin'} ·{' '}
                  {conv.status.charAt(0).toUpperCase() + conv.status.slice(1)}
                </span>
              </div>
              <div className="flex items-center gap-1 text-xs mt-2 opacity-70">
                <Clock className="w-3 h-3" />
                <span>
                  {new Date(conv.updated_at).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              </div>
            </motion.button>
          ))}
        </div>
      </motion.div>

      {/* Chat Area */}
      {selectedConversation ? (
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex-1 bg-white rounded-2xl shadow-lg flex flex-col"
        >
          {/* Chat Header */}
          <div className="bg-[#3d2415] text-white p-6 rounded-t-2xl flex items-center justify-between">
            <div>
              <h3 className="text-2xl font-serif">{selectedConversation.user_name}</h3>
              <p className="text-sm text-[#e8d5b7]">
                {selectedConversation.handled_by_ai ? '🤖 AI Handling' : '👨‍💼 Admin Handling'}
              </p>
            </div>
            <div className="flex gap-2">
              {selectedConversation.handled_by_ai && (
                <button
                  onClick={() => handleTakeover(selectedConversation.id)}
                  className="px-4 py-2 bg-[#e8d5b7] text-[#3d2415] rounded-lg font-semibold hover:bg-white transition-colors"
                >
                  Take Over
                </button>
              )}
              {selectedConversation.status === 'active' && (
                <button
                  onClick={() => handleCloseConversation(selectedConversation.id)}
                  className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg font-semibold transition-colors"
                >
                  Close
                </button>
              )}
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gray-50">
            {messages.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex ${msg.sender_role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-md px-4 py-2 rounded-lg ${
                    msg.sender_role === 'user'
                      ? 'bg-[#3d2415] text-white'
                      : msg.sender_role === 'admin'
                      ? 'bg-[#e8d5b7] text-[#3d2415]'
                      : 'bg-gray-200 text-gray-800'
                  }`}
                >
                  <p className="text-sm">{msg.content}</p>
                  <p className="text-xs opacity-70 mt-1">
                    {msg.sender_role === 'assistant'
                      ? '🤖 AI'
                      : msg.sender_role === 'admin'
                      ? '👨‍💼 Admin'
                      : 'Customer'}{' '}
                    · {new Date(msg.timestamp).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Reply Input */}
          <form onSubmit={handleSendReply} className="border-t p-6 bg-white rounded-b-2xl">
            <div className="flex gap-2">
              <input
                type="text"
                value={replyInput}
                onChange={(e) => setReplyInput(e.target.value)}
                placeholder="Type your reply..."
                disabled={loading}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-[#3d2415]"
              />
              <button
                type="submit"
                disabled={loading || !replyInput.trim()}
                className="bg-[#3d2415] hover:bg-[#2d1a0f] text-white px-6 py-2 rounded-lg disabled:opacity-50 flex items-center gap-2"
              >
                <Send className="w-4 h-4" />
                Send
              </button>
            </div>
          </form>
        </motion.div>
      ) : (
        <div className="flex-1 bg-white rounded-2xl shadow-lg flex items-center justify-center">
          <p className="text-gray-400 text-lg">Select a conversation to view messages</p>
        </div>
      )}
    </div>
  );
}
