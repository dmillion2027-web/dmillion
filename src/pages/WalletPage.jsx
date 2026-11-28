import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { adminSupabase } from '../admin/lib/adminSupabase';
import { 
  Wallet, Plus, TrendingUp, TrendingDown, 
  CreditCard, RefreshCw, ArrowUpRight, ArrowDownLeft,
  Clock, DollarSign
} from 'lucide-react';
import { loadStripe } from '@stripe/stripe-js';
import { Elements } from '@stripe/react-stripe-js';
import { AddFundsModal } from '../components/wallet/AddFundsModal';

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY);

export function WalletPage() {
  const { user } = useAuth();
  const [wallet, setWallet] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddFunds, setShowAddFunds] = useState(false);

  useEffect(() => {
    if (user) {
      fetchWalletData();
    }
  }, [user]);

  const fetchWalletData = async () => {
    try {
      setLoading(true);

      // Fetch wallet balance
      const { data: walletData, error: walletError } = await supabase
        .from('wallets')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (walletError) {
        // Create wallet if it doesn't exist
        const { data: newWallet, error: createError } = await adminSupabase
          .from('wallets')
          .insert([{ user_id: user.id, balance: 0.00 }])
          .select()
          .single();

        if (createError) throw createError;
        setWallet(newWallet);
      } else {
        setWallet(walletData);
      }

      // Fetch transactions
      const { data: transactionsData, error: transactionsError } = await supabase
        .from('wallet_transactions')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(50);

      if (transactionsError) throw transactionsError;
      setTransactions(transactionsData || []);

    } catch (error) {
      console.error('Error fetching wallet data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddFundsSuccess = () => {
    setShowAddFunds(false);
    fetchWalletData();
  };

  const getTransactionIcon = (type) => {
    switch (type) {
      case 'deposit': return <ArrowDownLeft className="w-5 h-5 text-green-600" />;
      case 'refund': return <RefreshCw className="w-5 h-5 text-blue-600" />;
      case 'purchase': return <ArrowUpRight className="w-5 h-5 text-red-600" />;
      case 'withdrawal': return <TrendingDown className="w-5 h-5 text-orange-600" />;
      default: return <DollarSign className="w-5 h-5 text-gray-600" />;
    }
  };

  const getTransactionColor = (type) => {
    switch (type) {
      case 'deposit': return 'text-green-600';
      case 'refund': return 'text-blue-600';
      case 'purchase': return 'text-red-600';
      case 'withdrawal': return 'text-orange-600';
      default: return 'text-gray-600';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen pt-20 bg-gradient-to-b from-stone-50 to-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-black mx-auto mb-4"></div>
          <p className="text-gray-600">Loading wallet...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-20 bg-gradient-to-b from-stone-50 to-white">
      <div className="container mx-auto px-6 py-12 max-w-6xl">

        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }} 
          animate={{ opacity: 1, y: 0 }}
          className="mb-10"
        >
          <h1 className="text-4xl font-serif mb-2">My Wallet</h1>
          <p className="text-gray-600">Manage your funds and transactions</p>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-8">

          {/* Wallet Balance Card */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }} 
            animate={{ opacity: 1, scale: 1 }}
            className="lg:col-span-1"
          >
            <div className="bg-gradient-to-br from-[#3d2415] to-[#5a3421] rounded-2xl shadow-lg p-8 text-white">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
                  <Wallet className="w-6 h-6" />
                </div>
                <button
                  onClick={() => fetchWalletData()}
                  className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                >
                  <RefreshCw className="w-5 h-5" />
                </button>
              </div>

              <p className="text-sm text-white/70 mb-2">Available Balance</p>
              <h2 className="text-4xl font-serif mb-6">
                ${wallet?.balance ? parseFloat(wallet.balance).toFixed(2) : '0.00'}
              </h2>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setShowAddFunds(true)}
                className="w-full py-3 bg-white text-[#3d2415] rounded-xl font-semibold flex items-center justify-center space-x-2 hover:bg-gray-100 transition-colors"
              >
                <Plus className="w-5 h-5" />
                <span>Add Funds</span>
              </motion.button>

              <div className="mt-6 pt-6 border-t border-white/20">
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-white/70">Total Deposits</span>
                  <span className="font-semibold">
                    ${transactions
                      .filter(t => t.type === 'deposit' || t.type === 'refund')
                      .reduce((sum, t) => sum + parseFloat(t.amount || 0), 0)
                      .toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-white/70">Total Spent</span>
                  <span className="font-semibold">
                    ${transactions
                      .filter(t => t.type === 'purchase')
                      .reduce((sum, t) => sum + Math.abs(parseFloat(t.amount || 0)), 0)
                      .toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Transactions List */}
          <motion.div 
            initial={{ opacity: 0, x: 20 }} 
            animate={{ opacity: 1, x: 0 }}
            className="lg:col-span-2"
          >
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-serif">Transaction History</h2>
                <Clock className="w-5 h-5 text-gray-400" />
              </div>

              {transactions.length === 0 ? (
                <div className="text-center py-12">
                  <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Wallet className="w-8 h-8 text-gray-400" />
                  </div>
                  <p className="text-gray-600 mb-2">No transactions yet</p>
                  <p className="text-sm text-gray-400">Add funds to get started</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {transactions.map((transaction) => (
                    <motion.div
                      key={transaction.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors"
                    >
                      <div className="flex items-center space-x-4">
                        <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm">
                          {getTransactionIcon(transaction.type)}
                        </div>
                        <div>
                          <p className="font-medium capitalize">{transaction.type}</p>
                          <p className="text-sm text-gray-500">{transaction.description || 'No description'}</p>
                          <p className="text-xs text-gray-400 mt-1">
                            {new Date(transaction.created_at).toLocaleString('en-US', {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className={`text-lg font-semibold ${getTransactionColor(transaction.type)}`}>
                          {parseFloat(transaction.amount) >= 0 ? '+' : ''}
                          ${Math.abs(parseFloat(transaction.amount)).toFixed(2)}
                        </p>
                        <p className="text-xs text-gray-400">
                          Balance: ${parseFloat(transaction.balance_after).toFixed(2)}
                        </p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>

        </div>
      </div>

      {/* Add Funds Modal */}
      {showAddFunds && (
        <Elements stripe={stripePromise}>
          <AddFundsModal
            userId={user.id}
            onClose={() => setShowAddFunds(false)}
            onSuccess={handleAddFundsSuccess}
          />
        </Elements>
      )}
    </div>
  );
}
