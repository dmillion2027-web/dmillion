import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { Mail, Inbox, Trash2, ArrowLeft } from 'lucide-react';

export function DashboardInbox() {
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [messagesLoading, setMessagesLoading] = useState(true);
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [filter, setFilter] = useState('all'); // all, unread, read, archived

  useEffect(() => {
    if (!user) return;
    
    fetchMessages();

    // Setup real-time subscription
    const sub = supabase
      .channel(`messages-${user.id}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'messages', filter: `user_id=eq.${user.id}` },
        () => fetchMessages()
      )
      .subscribe();

    // Cleanup subscription on unmount
    return () => {
      supabase.removeChannel(sub);
    };
  }, [user]);

  const fetchMessages = async () => {
    if (!user) return;
    try {
      setMessagesLoading(true);
      const { data, error } = await supabase
        .from('messages')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });
      if (error) throw error;
      setMessages(data || []);
    } catch (err) {
      console.error('Fetch messages error:', err);
      setMessages([]);
    } finally {
      setMessagesLoading(false);
    }
  };

  const handleMarkAsRead = async (messageId) => {
    try {
      await supabase
        .from('messages')
        .update({ status: 'read', read_at: new Date().toISOString() })
        .eq('id', messageId);
      setMessages(prev =>
        prev.map(m =>
          m.id === messageId
            ? { ...m, status: 'read', read_at: new Date().toISOString() }
            : m
        )
      );
    } catch (err) {
      console.error('Mark as read error:', err);
    }
  };

  const handleDeleteMessage = async (messageId) => {
    try {
      await supabase
        .from('messages')
        .update({ status: 'archived' })
        .eq('id', messageId);
      setMessages(prev => prev.filter(m => m.id !== messageId));
      setSelectedMessage(null);
    } catch (err) {
      console.error('Delete message error:', err);
    }
  };

  const getFilteredMessages = () => {
    return messages.filter(m => {
      if (filter === 'unread') return m.status === 'unread';
      if (filter === 'read') return m.status === 'read';
      if (filter === 'archived') return m.status === 'archived';
      return m.status !== 'archived';
    });
  };

  const filteredMessages = getFilteredMessages();
  const unreadCount = messages.filter(m => m.status === 'unread').length;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg sm:text-2xl font-serif">Inbox</h2>
        {unreadCount > 0 && (
          <span className="inline-flex items-center px-3 py-1 bg-red-100 text-red-700 rounded-full text-sm font-medium">
            {unreadCount} new
          </span>
        )}
      </div>

      {/* Filter Tabs */}
      <div className="flex space-x-2 mb-6 border-b border-gray-200">
        {[
          { id: 'all', label: 'All', icon: Inbox },
          { id: 'unread', label: 'Unread', icon: Mail },
          { id: 'read', label: 'Read', icon: Mail },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => {
              setFilter(tab.id);
              setSelectedMessage(null);
            }}
            className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
              filter === tab.id
                ? 'border-[#e8d5b7] text-black'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Messages List or Detail View */}
      {messagesLoading ? (
        <div className="flex justify-center py-12">
          <div className="w-8 h-8 border-4 border-[#e8d5b7] border-t-transparent rounded-full animate-spin" />
        </div>
      ) : selectedMessage ? (
        // Message Detail View
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 20 }}
          className="bg-white border border-gray-200 rounded-lg p-6"
        >
          <button
            onClick={() => setSelectedMessage(null)}
            className="flex items-center space-x-2 text-[#e8d5b7] hover:text-[#d4c1a3] mb-6 font-medium transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Inbox</span>
          </button>

          <div className="mb-6 pb-6 border-b border-gray-200">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-2xl font-serif font-bold mb-2">{selectedMessage.subject}</h3>
                <p className="text-gray-600 text-sm">
                  {new Date(selectedMessage.created_at).toLocaleDateString('en-US', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </p>
              </div>
              <span className={`px-3 py-1 rounded-full text-xs font-medium capitalize ${
                selectedMessage.status === 'read'
                  ? 'bg-blue-100 text-blue-700'
                  : 'bg-yellow-100 text-yellow-700'
              }`}>
                {selectedMessage.status}
              </span>
            </div>
          </div>

          <div className="prose prose-sm max-w-none mb-6">
            <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">
              {selectedMessage.message}
            </p>
          </div>

          <div className="flex gap-3 pt-6 border-t border-gray-200">
            {selectedMessage.status === 'unread' && (
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  handleMarkAsRead(selectedMessage.id);
                  setSelectedMessage(null);
                }}
                className="px-4 py-2 bg-blue-100 text-blue-700 rounded-lg text-sm font-medium hover:bg-blue-200 transition-colors"
              >
                Mark as Read
              </motion.button>
            )}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => handleDeleteMessage(selectedMessage.id)}
              className="flex items-center space-x-2 px-4 py-2 border border-red-200 bg-red-50 text-red-600 rounded-lg text-sm font-medium hover:bg-red-100 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              <span>Delete</span>
            </motion.button>
          </div>
        </motion.div>
      ) : filteredMessages.length === 0 ? (
        // Empty State
        <div className="text-center py-12 bg-gray-50 rounded-lg border border-gray-200">
          <Inbox className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-600 mb-4">
            {filter === 'unread' ? 'No unread messages' : 'No messages yet'}
          </p>
        </div>
      ) : (
        // Messages List
        <motion.div layout className="space-y-3">
          {filteredMessages.map((message, idx) => (
            <motion.button
              key={message.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              onClick={() => {
                if (message.status === 'unread') {
                  handleMarkAsRead(message.id);
                }
                setSelectedMessage(message);
              }}
              className={`w-full text-left p-4 border rounded-lg transition-all ${
                message.status === 'unread'
                  ? 'border-yellow-200 bg-yellow-50 hover:border-yellow-300'
                  : 'border-gray-200 bg-white hover:border-gray-300'
              }`}
            >
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center space-x-3">
                  <div
                    className={`w-2 h-2 rounded-full flex-shrink-0 ${
                      message.status === 'unread' ? 'bg-yellow-500' : 'bg-gray-300'
                    }`}
                  />
                  <div className="flex-1 min-w-0">
                    <h4 className={`font-semibold text-sm ${
                      message.status === 'unread' ? 'text-black' : 'text-gray-700'
                    }`}>
                      {message.subject}
                    </h4>
                    <p className={`text-xs mt-0.5 ${
                      message.status === 'unread'
                        ? 'text-gray-700'
                        : 'text-gray-500'
                    }`}>
                      {message.message.length > 80 ? message.message.substring(0, 80) + "..." : message.message}
                    </p>
                  </div>
                </div>
                <span className="text-xs text-gray-500 flex-shrink-0 ml-2">
                  {new Date(message.created_at).toLocaleDateString()}
                </span>
              </div>
            </motion.button>
          ))}
        </motion.div>
      )}
    </div>
  );
}
