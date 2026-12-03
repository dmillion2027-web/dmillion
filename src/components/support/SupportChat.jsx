import { useState, useRef, useEffect } from 'react';
import { Send, MessageCircle, X, Minimize2, Maximize2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '../../lib/supabase';

export function SupportChat({ userId, userName }) {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [adminTakeover, setAdminTakeover] = useState(false);
  const [conversationId, setConversationId] = useState(null);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Initialize conversation or restore existing one
  useEffect(() => {
    if (isOpen && !conversationId) {
      // Check if there's an active conversation for this user
      restoreOrCreateConversation();
    }
  }, [isOpen]);

  const restoreOrCreateConversation = async () => {
    try {
      const guestId = userId || 'guest-' + Date.now();
      
      // Try to find an existing active conversation
      const { data: existingConv, error: searchError } = await supabase
        .from('support_conversations')
        .select('*')
        .eq('user_id', guestId)
        .eq('status', 'active')
        .order('updated_at', { ascending: false })
        .limit(1);

      if (!searchError && existingConv && existingConv.length > 0) {
        // Restore existing conversation
        setConversationId(existingConv[0].id);
        setAdminTakeover(!existingConv[0].handled_by_ai);
        
        // Fetch existing messages
        const { data: msgs } = await supabase
          .from('support_messages')
          .select('*')
          .eq('conversation_id', existingConv[0].id)
          .order('timestamp', { ascending: true });

        const restoredMessages = (msgs || []).map((msg) => ({
          id: msg.id,
          role: msg.sender_role,
          content: msg.content,
          timestamp: new Date(msg.timestamp),
        }));

        setMessages(restoredMessages);
      } else {
        // Create new conversation
        createConversation();
      }
    } catch (err) {
      console.error('Error restoring conversation:', err);
      createConversation();
    }
  };

  // Poll for new messages from admin every 3 seconds
  useEffect(() => {
    if (conversationId && isOpen) {
      const interval = setInterval(() => {
        fetchMessagesFromDb();
      }, 3000);
      return () => clearInterval(interval);
    }
  }, [conversationId, isOpen]);

  const fetchMessagesFromDb = async () => {
    if (!conversationId) return;
    
    try {
      const { data, error } = await supabase
        .from('support_messages')
        .select('*')
        .eq('conversation_id', conversationId)
        .order('timestamp', { ascending: true });

      if (error) throw error;

      // Convert DB messages to local format
      const dbMessages = (data || []).map((msg) => ({
        id: msg.id,
        role: msg.sender_role, // 'user', 'assistant', or 'admin'
        content: msg.content,
        timestamp: new Date(msg.timestamp),
      }));

      // Check if admin has taken over
      const { data: convData } = await supabase
        .from('support_conversations')
        .select('handled_by_ai, admin_id')
        .eq('id', conversationId)
        .single();

      if (convData && !convData.handled_by_ai) {
        setAdminTakeover(true);
      }

      // Only update messages if we're not currently loading (AI is responding)
      // This prevents wiping out messages while AI is typing
      if (!loading) {
        setMessages(dbMessages);
      }
    } catch (err) {
      console.error('Error fetching messages:', err);
    }
  };

  const createConversation = async () => {
    try {
      // Allow guests to chat
      const guestId = userId || 'guest-' + Date.now();
      const guestName = userName || 'Guest';

      const { data, error } = await supabase
        .from('support_conversations')
        .insert([
          {
            user_id: guestId,
            user_name: guestName,
            status: 'active',
            handled_by_ai: true,
            admin_id: null,
          },
        ])
        .select();

      if (error) throw error;
      setConversationId(data[0].id);

      // Add welcome message
      setMessages([
        {
          id: 'welcome',
          role: 'assistant',
          content:
            'Hello! 👋 I\'m the AI support assistant. How can I help you today? I\'ll handle your inquiry, and if you need a human touch, an admin will take over shortly.',
          timestamp: new Date(),
        },
      ]);
    } catch (err) {
      console.error('Error creating conversation:', err);
    }
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage = {
      id: Date.now(),
      role: 'user',
      content: input,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      // If admin has taken over, send to admin
      if (adminTakeover) {
        await saveMessageToDb(conversationId, 'user', input);
        setLoading(false);
        return;
      }

      // Otherwise, get AI response
      const response = await fetch(
        'https://api.groq.com/openai/v1/chat/completions',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${import.meta.env.VITE_GROQ_API_KEY}`,
          },
          body: JSON.stringify({
            model: 'openai/gpt-oss-120b', // GPT OSS 120B - 500 tokens/sec, free tier
            messages: [
              {
                role: 'system',
                content: `You are a helpful customer support assistant for Dmillion, a luxury fashion e-commerce platform. 
                You help with questions about products, orders, shipping, returns, and general inquiries.
                Be friendly, professional, and concise. If the customer needs something you can't handle (account issues, complex technical problems), 
                suggest that an admin will help them soon.`,
              },
              ...messages.map((msg) => ({
                role: msg.role === 'assistant' ? 'assistant' : 'user',
                content: msg.content,
              })),
              {
                role: 'user',
                content: input,
              },
            ],
            temperature: 0.7,
            max_tokens: 500,
          }),
        }
      );

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error('Groq API error details:', errorData);
        throw new Error(errorData.error?.message || 'Failed to get AI response');
      }

      const data = await response.json();
      const aiMessage = {
        id: Date.now() + 1,
        role: 'assistant',
        content: data.choices[0].message.content,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, aiMessage]);

      // Save to database
      await saveMessageToDb(conversationId, 'user', input);
      await saveMessageToDb(conversationId, 'assistant', aiMessage.content);
    } catch (err) {
      console.error('Error getting AI response:', err);
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 2,
          role: 'assistant',
          content:
            'Sorry, I had a problem processing that. Please try again or wait for an admin to assist you.',
          timestamp: new Date(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const saveMessageToDb = async (convId, role, content) => {
    try {
      await supabase.from('support_messages').insert([
        {
          conversation_id: convId,
          sender_role: role,
          content,
          timestamp: new Date(),
        },
      ]);
    } catch (err) {
      console.error('Error saving message:', err);
    }
  };

  return (
    <>
      {/* Chat Button - Responsive */}
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 w-12 h-12 sm:w-14 sm:h-14 bg-[#3d2415] hover:bg-[#2d1a0f] text-white rounded-full shadow-lg flex items-center justify-center z-40 transition-all"
      >
        <MessageCircle className="w-5 h-5 sm:w-6 sm:h-6" />
      </motion.button>

      {/* Chat Window - Fully Responsive */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            className="fixed bottom-20 right-4 sm:bottom-24 sm:right-6 w-[calc(100vw-2rem)] sm:w-96 h-[70vh] sm:h-[600px] bg-white rounded-2xl shadow-2xl z-50 flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="bg-[#3d2415] text-white p-3 sm:p-4 rounded-t-2xl flex items-center justify-between flex-shrink-0">
              <div className="min-w-0">
                <h3 className="font-semibold text-sm sm:text-base truncate">Dmillion Support</h3>
                <p className="text-xs text-[#e8d5b7]">
                  {adminTakeover ? '✓ Admin' : '🤖 AI'} Assistant
                </p>
              </div>
              <div className="flex gap-1 sm:gap-2 flex-shrink-0">
                <button
                  onClick={() => setIsMinimized(!isMinimized)}
                  className="p-1 hover:bg-[#2d1a0f] rounded"
                >
                  {isMinimized ? (
                    <Maximize2 className="w-4 h-4" />
                  ) : (
                    <Minimize2 className="w-4 h-4" />
                  )}
                </button>
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-1 hover:bg-[#2d1a0f] rounded"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {!isMinimized && (
              <>
                {/* Messages - Scrollable */}
                <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-3 sm:space-y-4 bg-gray-50">
                  {messages.map((msg) => (
                    <motion.div
                      key={msg.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`flex ${
                        msg.role === 'user' ? 'justify-end' : 'justify-start'
                      }`}
                    >
                      <div
                        className={`max-w-[85%] sm:max-w-xs px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm break-words ${
                          msg.role === 'user'
                            ? 'bg-[#3d2415] text-white'
                            : 'bg-gray-200 text-gray-800'
                        }`}
                      >
                        <p>{msg.content}</p>
                        <p className="text-xs opacity-70 mt-1">
                          {msg.timestamp.toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </p>
                      </div>
                    </motion.div>
                  ))}
                  {loading && (
                    <div className="flex justify-start">
                      <div className="bg-gray-200 text-gray-800 px-3 sm:px-4 py-2 rounded-lg">
                        <div className="flex gap-1">
                          <div
                            className="w-2 h-2 bg-gray-500 rounded-full animate-bounce"
                            style={{ animationDelay: '0s' }}
                          />
                          <div
                            className="w-2 h-2 bg-gray-500 rounded-full animate-bounce"
                            style={{ animationDelay: '0.1s' }}
                          />
                          <div
                            className="w-2 h-2 bg-gray-500 rounded-full animate-bounce"
                            style={{ animationDelay: '0.2s' }}
                          />
                        </div>
                      </div>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>

                {/* Input - Responsive */}
                <form onSubmit={sendMessage} className="border-t p-2 sm:p-4 bg-white flex-shrink-0">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      placeholder="Type message..."
                      disabled={loading}
                      className="flex-1 px-3 sm:px-4 py-2 text-xs sm:text-sm border border-gray-300 rounded-lg focus:outline-none focus:border-[#3d2415]"
                    />
                    <button
                      type="submit"
                      disabled={loading || !input.trim()}
                      className="bg-[#3d2415] hover:bg-[#2d1a0f] text-white px-2 sm:px-4 py-2 rounded-lg disabled:opacity-50 flex items-center justify-center flex-shrink-0"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </div>
                </form>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
