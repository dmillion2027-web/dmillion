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

  const handleDeleteConversation = async (conversationId) => {
    if (!confirm('Are you sure you want to delete this conversation? This cannot be undone.')) {
      return;
    }

    try {
      const { error } = await adminSupabase
        .from('support_conversations')
        .delete()
        .eq('id', conversationId);

      if (error) throw error;
      
      // If this was the selected conversation, clear selection
      if (selectedConversation?.id === conversationId) {
        setSelectedConversation(null);
      }
      
      fetchConversations();
    } catch (err) {
      console.error('Error deleting conversation:', err);
      alert('Failed to delete conversation. Please try again.');
    }
  };

  return (
    <div className="p-3 sm:p-6 min-h-screen flex flex-col lg:flex-row gap-3 sm:gap-6 bg-gray-50">
      {/* Conversations List - Responsive, hides on mobile when chat selected */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className={`w-full lg:w-80 bg-white rounded-2xl shadow-lg p-3 sm:p-4 overflow-y-auto max-h-[40vh] lg:max-h-screen ${
          selectedConversation ? 'hidden lg:block' : 'block'
        }`}
      >
        <h2 className="text-xl sm:text-2xl font-serif mb-3 sm:mb-4">Support Conversations</h2>
        <div className="space-y-2">
          {conversations.map((conv) => (
            <motion.div
              key={conv.id}
              className="relative"
            >
              <motion.button
                whileHover={{ x: 4 }}
                onClick={() => setSelectedConversation(conv)}
                className={`w-full text-left p-3 sm:p-4 rounded-xl transition-colors ${
                  selectedConversation?.id === conv.id
                    ? 'bg-[#3d2415] text-white'
                    : 'bg-gray-100 hover:bg-gray-200'
                }`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <User className="w-3 h-3 sm:w-4 sm:h-4" />
                  <p className="font-semibold text-sm sm:text-base truncate">{conv.user_name}</p>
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
            {conv.status === 'resolved' && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleDeleteConversation(conv.id);
                }}
                className="absolute top-2 right-2 p-1.5 bg-red-500 hover:bg-red-600 text-white rounded-lg text-xs opacity-0 group-hover:opacity-100 transition-opacity"
                title="Delete conversation"
              >
                🗑️
              </button>
            )}
          </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Chat Area - Responsive, shows on mobile when selected */}
      {selectedConversation ? (
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex-1 bg-white rounded-2xl shadow-lg flex flex-col min-h-[80vh] lg:min-h-0"
        >
          {/* Back button for mobile */}
          <button
            onClick={() => setSelectedConversation(null)}
            className="lg:hidden bg-gray-100 text-gray-700 px-4 py-2 m-3 rounded-lg font-semibold hover:bg-gray-200 transition-colors flex items-center gap-2"
          >
            ← Back to conversations
          </button>
          
          {/* Chat Header - Responsive */}
          <div className="bg-[#3d2415] text-white p-3 sm:p-6 rounded-t-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="min-w-0">
              <h3 className="text-lg sm:text-2xl font-serif truncate">{selectedConversation.user_name}</h3>
              <p className="text-xs sm:text-sm text-[#e8d5b7]">
                {selectedConversation.handled_by_ai ? '🤖 AI Handling' : '👨‍💼 Admin Handling'}
              </p>
            </div>
            <div className="flex gap-2 w-full sm:w-auto">
              {selectedConversation.handled_by_ai && (
                <button
                  onClick={() => handleTakeover(selectedConversation.id)}
                  className="flex-1 sm:flex-none px-3 sm:px-4 py-2 text-xs sm:text-sm bg-[#e8d5b7] text-[#3d2415] rounded-lg font-semibold hover:bg-white transition-colors"
                >
                  Take Over
                </button>
              )}
              {selectedConversation.status === 'active' && (
                <button
                  onClick={() => handleCloseConversation(selectedConversation.id)}
                  className="flex-1 sm:flex-none px-3 sm:px-4 py-2 text-xs sm:text-sm bg-green-500 hover:bg-green-600 text-white rounded-lg font-semibold transition-colors"
                >
                  Resolve
                </button>
              )}
              {selectedConversation.status === 'resolved' && (
                <button
                  onClick={() => handleDeleteConversation(selectedConversation.id)}
                  className="flex-1 sm:flex-none px-3 sm:px-4 py-2 text-xs sm:text-sm bg-red-500 hover:bg-red-600 text-white rounded-lg font-semibold transition-colors"
                >
                  Delete
                </button>
              )}
            </div>
          </div>

          {/* Messages - Responsive */}
          <div className="flex-1 overflow-y-auto p-3 sm:p-6 space-y-3 sm:space-y-4 bg-gray-50">
            {messages.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex ${msg.sender_role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] sm:max-w-md px-3 sm:px-4 py-2 rounded-lg text-sm sm:text-base break-words ${
                    msg.sender_role === 'user'
                      ? 'bg-[#3d2415] text-white'
                      : msg.sender_role === 'admin'
                      ? 'bg-[#e8d5b7] text-[#3d2415]'
                      : 'bg-gray-200 text-gray-800'
                  }`}
                >
                  <p>{msg.content}</p>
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

          {/* Reply Input - Responsive */}
          <form onSubmit={handleSendReply} className="border-t p-3 sm:p-6 bg-white rounded-b-2xl">
            <div className="flex gap-2">
              <input
                type="text"
                value={replyInput}
                onChange={(e) => setReplyInput(e.target.value)}
                placeholder="Type your reply..."
                disabled={loading}
                className="flex-1 px-3 sm:px-4 py-2 text-sm sm:text-base border border-gray-300 rounded-lg focus:outline-none focus:border-[#3d2415]"
              />
              <button
                type="submit"
                disabled={loading || !replyInput.trim()}
                className="bg-[#3d2415] hover:bg-[#2d1a0f] text-white px-3 sm:px-6 py-2 rounded-lg disabled:opacity-50 flex items-center gap-2"
              >
                <Send className="w-4 h-4" />
                <span className="hidden sm:inline">Send</span>
              </button>
            </div>
          </form>
        </motion.div>
      ) : (
        <div className="flex-1 bg-white rounded-2xl shadow-lg flex items-center justify-center min-h-[40vh]">
          <p className="text-gray-400 text-sm sm:text-lg px-4 text-center">Select a conversation to view messages</p>
        </div>
      )}
    </div>
  );
}
