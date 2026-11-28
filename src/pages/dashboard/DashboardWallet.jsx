import { motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { Wallet, Plus, TrendingDown, TrendingUp } from 'lucide-react';

export function DashboardWallet() {
  const { user } = useAuth();
  const [walletBalance, setWalletBalance] = useState(0);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddFunds, setShowAddFunds] = useState(false);
  const [addAmount, setAddAmount] = useState('');
  const [addingFunds, setAddingFunds] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!user) return;
    
    fetchWalletData();

    // Setup real-time subscription
    const sub = supabase
      .channel(`wallet-${user.id}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'wallet_transactions', filter: `user_id=eq.${user.id}` },
        () => fetchWalletData()
      )
      .subscribe();

    // Cleanup subscription on unmount
    return () => {
      supabase.removeChannel(sub);
    };
  }, [user]);

  const fetchWalletData = async () => {
    if (!user) return;
    try {
      setLoading(true);
      
      // Fetch wallet balance
      const { data: walletData, error: walletError } = await supabase
        .from('wallets')
        .select('balance')
        .eq('user_id', user.id)
        .single();
      
      if (walletError && walletError.code !== 'PGRST116') throw walletError;
      setWalletBalance(walletData?.balance || 0);

      // Fetch transactions
      const { data: transactionsData, error: transactionsError } = await supabase
        .from('wallet_transactions')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(10);
      
      if (transactionsError) throw transactionsError;
      setTransactions(transactionsData || []);
    } catch (err) {
      console.error('Fetch wallet error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddFunds = async (e) => {
    e.preventDefault();
    if (!addAmount || parseFloat(addAmount) <= 0) {
      setMessage('Please enter a valid amount');
      return;
    }

    setAddingFunds(true);
    setMessage('');
    try {
      const amount = parseFloat(addAmount);

      // Update or create wallet
      const { data: existingWallet, error: fetchError } = await supabase
        .from('wallets')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (fetchError && fetchError.code !== 'PGRST116') throw fetchError;

      if (existingWallet) {
        const { error } = await supabase
          .from('wallets')
          .update({ balance: existingWallet.balance + amount })
          .eq('user_id', user.id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('wallets')
          .insert([{ user_id: user.id, balance: amount }]);
        if (error) throw error;
      }

      // Create transaction record
      const { error: transactionError } = await supabase
        .from('wallet_transactions')
        .insert([{
          user_id: user.id,
          type: 'deposit',
          amount: amount
        }]);
      if (transactionError) {
        console.error('Transaction insert error:', transactionError);
        throw transactionError;
      }

      setMessage(`✓ Successfully added $${amount.toFixed(2)} to your wallet!`);
      setAddAmount('');
      setShowAddFunds(false);
      await fetchWalletData();
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      console.error('Add funds error:', err);
      console.error('Error details:', {
        message: err.message,
        details: err.details,
        hint: err.hint,
        code: err.code
      });
      setMessage('✗ Failed to add funds. Please try again.');
    } finally {
      setAddingFunds(false);
    }
  };

  return (
    <div>
      <h2 className="text-lg sm:text-2xl font-serif mb-6">My Wallet</h2>

      {/* Wallet Balance Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        whileHover={{ y: -4, boxShadow: '0 8px 24px rgba(0,0,0,0.08)' }}
        className="bg-gradient-to-br from-[#e8d5b7] to-[#d4c1a3] rounded-lg p-8 mb-6 text-black shadow-lg"
      >
        <div className="flex items-center justify-between mb-6">
          <div>
            <p className="text-sm font-medium opacity-80">Wallet Balance</p>
            <p className="text-4xl sm:text-5xl font-serif font-bold mt-2">
              ${walletBalance.toFixed(2)}
            </p>
          </div>
          <div className="w-16 h-16 bg-black/10 rounded-full flex items-center justify-center">
            <Wallet className="w-8 h-8 text-black" />
          </div>
        </div>

        <div className="flex gap-3">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowAddFunds(!showAddFunds)}
            className="flex items-center space-x-2 px-4 py-2 bg-black text-white rounded-lg text-sm font-medium hover:bg-black/80 transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Add Funds</span>
          </motion.button>
        </div>
      </motion.div>

      {/* Add Funds Form */}
      {showAddFunds && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className="bg-gray-50 border border-gray-200 rounded-lg p-6 mb-6"
        >
          <h3 className="text-lg font-semibold mb-4">Add Funds to Wallet</h3>
          <form onSubmit={handleAddFunds} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Amount (USD)</label>
              <div className="relative">
                <span className="absolute left-4 top-3 text-gray-500">$</span>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={addAmount}
                  onChange={(e) => setAddAmount(e.target.value)}
                  placeholder="0.00"
                  className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#e8d5b7]"
                />
              </div>
            </div>

            {message && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className={`text-sm font-medium p-3 rounded-lg ${
                  message.startsWith('✓')
                    ? 'bg-green-50 text-green-700'
                    : 'bg-red-50 text-red-700'
                }`}
              >
                {message}
              </motion.div>
            )}

            <div className="flex gap-3">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                type="submit"
                disabled={addingFunds}
                className="flex-1 px-4 py-2 bg-[#e8d5b7] text-black rounded-lg font-medium hover:bg-[#d4c1a3] transition-colors disabled:opacity-50 flex items-center justify-center"
              >
                {addingFunds ? (
                  <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                ) : (
                  'Add Funds'
                )}
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                type="button"
                onClick={() => setShowAddFunds(false)}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-100 transition-colors"
              >
                Cancel
              </motion.button>
            </div>
          </form>
        </motion.div>
      )}

      {/* Transactions History */}
      <div>
        <h3 className="text-lg font-semibold mb-4">Transaction History</h3>
        
        {loading ? (
          <div className="flex justify-center py-8">
            <div className="w-8 h-8 border-4 border-[#e8d5b7] border-t-transparent rounded-full animate-spin" />
          </div>
        ) : transactions.length === 0 ? (
          <div className="text-center py-8 bg-gray-50 rounded-lg border border-gray-200">
            <p className="text-gray-500">No transactions yet</p>
          </div>
        ) : (
          <div className="space-y-3">
            {transactions.map((tx) => (
              <motion.div
                key={tx.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center space-x-3">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      tx.type === 'deposit'
                        ? 'bg-green-100'
                        : 'bg-red-100'
                    }`}
                  >
                    {tx.type === 'deposit' ? (
                      <TrendingUp className="w-5 h-5 text-green-600" />
                    ) : (
                      <TrendingDown className="w-5 h-5 text-red-600" />
                    )}
                  </div>
                  <div>
                    <p className="font-semibold text-sm capitalize">{tx.description}</p>
                    <p className="text-xs text-gray-500">
                      {new Date(tx.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <span
                  className={`text-sm font-semibold ${
                    tx.type === 'deposit'
                      ? 'text-green-600'
                      : 'text-red-600'
                  }`}
                >
                  {tx.type === 'deposit' ? '+' : '-'}${parseFloat(tx.amount).toFixed(2)}
                </span>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
