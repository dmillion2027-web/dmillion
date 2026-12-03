import { motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { Wallet, Plus, TrendingDown, TrendingUp, CreditCard } from 'lucide-react';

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
    
    // Check for payment success
    const params = new URLSearchParams(window.location.search);
    if (params.get('payment') === 'success') {
      const amount = parseFloat(params.get("amount"));
      const userId = params.get("user_id");
      window.history.replaceState({}, '', '/dashboard/wallet');
    processStripePayment(amount, userId);
    } else {
      loadWallet();
    }

    // Real-time updates
    const channel = supabase
      .channel(`wallet_${user.id}`)
      .on('postgres_changes', 
        { event: '*', schema: 'public', table: 'wallets', filter: `user_id=eq.${user.id}` },
        () => loadWallet()
      )
      .on('postgres_changes',
        { event: '*', schema: 'public', table: 'wallet_transactions', filter: `user_id=eq.${user.id}` },
        () => loadWallet()
      )
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [user]);

  const processStripePayment = async (amount, userId) => {
    try {
      if (!amount || isNaN(amount) || !userId || userId !== user.id) {
        console.error("Invalid payment data",{amount,userId});
        setMessage("Payment verification failed. Contact support.");
        loadWallet();
        return;
      }

      console.log('Processing payment:', amount, 'for user:', userId);

      // Get or create wallet
      let { data: wallet } = await supabase
        .from('wallets')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (!wallet) {
        const { data: newWallet } = await supabase
          .from('wallets')
          .insert({ user_id: user.id, balance: 0 })
          .select()
          .single();
        wallet = newWallet;
      }

      // Update balance
      const newBalance = (wallet.balance || 0) + amount;
      const { error: updateError } = await supabase
        .from('wallets')
        .update({ balance: newBalance })
        .eq('id', wallet.id);

      if (updateError) throw updateError;

      // Create transaction
      const { error: txError } = await supabase
        .from('wallet_transactions')
        .insert({
          wallet_id: wallet.id,
          user_id: user.id,
          type: 'deposit',
          amount: amount,
          description: 'Wallet Top-up',
          balance_after: newBalance
        });

      if (txError) throw txError;

      setWalletBalance(newBalance);
      setMessage(`âœ… Added $${amount.toFixed(2)} to your wallet!`);
      setTimeout(() => setMessage(''), 5000);
      loadWallet();
      
      console.log('âœ… Payment processed successfully');
    } catch (err) {
      console.error('Payment processing error:', err);
      setMessage('âŒ Payment failed. Contact support.');
    }
  };

  const loadWallet = async () => {
    if (!user) return;
    
    try {
      setLoading(true);

      // Get wallet
      let { data: wallet, error } = await supabase
        .from('wallets')
        .select('balance')
        .eq('user_id', user.id)
        .single();

      if (error && error.code === 'PGRST116') {
        // Create wallet if doesn't exist
        const { data: newWallet } = await supabase
          .from('wallets')
          .insert({ user_id: user.id, balance: 0 })
          .select('balance')
          .single();
        wallet = newWallet;
      }

      setWalletBalance(wallet?.balance || 0);

      // Get transactions
      const { data: txData } = await supabase
        .from('wallet_transactions')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(20);

      setTransactions(txData || []);
    } catch (err) {
      console.error('Load wallet error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddFunds = async (e) => {
    e.preventDefault();
    
    const amount = parseFloat(addAmount);
    if (!amount || amount <= 0) {
      setMessage('âŒ Enter a valid amount');
      return;
    }

    setAddingFunds(true);
    setMessage('');

    try {
      // Call Stripe API
      const res = await fetch('/api/create-checkout-session.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: Math.round(amount * 100),
          user_id: user.id,
          type: 'wallet_topup',
          returnUrl: `${window.location.origin}/dashboard/wallet`
        })
      });

      const data = await res.json();

      if (!data.url) {
        throw new Error(data.error || 'Stripe session failed');
      }

      // Redirect to Stripe
      window.location.href = data.url;
    } catch (err) {
      console.error('Stripe error:', err);
      setMessage(`âŒ ${err.message}`);
      setAddingFunds(false);
    }
  };

  return (
    <div>
      <h2 className="text-lg sm:text-2xl font-serif mb-6">My Wallet</h2>

      {/* Balance Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-br from-[#e8d5b7] to-[#d4c1a3] rounded-lg p-5 sm:p-8 mb-6 text-black shadow-lg"
      >
        <div className="flex items-center justify-between mb-4 sm:mb-6">
          <div>
            <p className="text-sm font-medium opacity-80">Wallet Balance</p>
            <p className="text-2xl sm:text-5xl font-serif font-bold mt-1 sm:mt-2">
              ${walletBalance.toFixed(2)}
            </p>
          </div>
          <div className="w-12 h-12 sm:w-16 sm:h-16 bg-black/10 rounded-full flex items-center justify-center">
            <Wallet className="w-6 h-6 sm:w-8 sm:h-8 text-black" />
          </div>
        </div>

        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setShowAddFunds(!showAddFunds)}
          className="flex items-center space-x-1.5 sm:space-x-2 px-3 py-1.5 sm:px-4 sm:py-2 bg-black text-white rounded-lg text-xs sm:text-sm font-medium"
        >
          <Plus className="w-3 h-3 sm:w-4 sm:h-4" />
          <span>Add Funds</span>
        </motion.button>
      </motion.div>

      {/* Add Funds */}
      {showAddFunds && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gray-50 border border-gray-200 rounded-lg p-4 sm:p-6 mb-6"
        >
          <h3 className="text-base sm:text-lg font-semibold mb-3 sm:mb-4">Add Funds</h3>
          <form onSubmit={handleAddFunds} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Amount (USD)</label>
              <div className="relative">
                <span className="absolute left-4 top-3 text-gray-500">$</span>
                <input
                  type="number"
                  step="0.01"
                  min="1"
                  value={addAmount}
                  onChange={(e) => setAddAmount(e.target.value)}
                  placeholder="0.00"
                  className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#e8d5b7]"
                  required
                />
              </div>
            </div>

            {message && (
              <div className={`text-sm p-3 rounded-lg ${
                message.startsWith('âœ…') ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
              }`}>
                {message}
              </div>
            )}

            <div className="flex gap-3">
              <button
                type="submit"
                disabled={addingFunds}
                className="flex-1 px-3 py-2 sm:px-4 bg-[#e8d5b7] text-black rounded-lg text-xs sm:text-sm font-medium hover:bg-[#d4c1a3] disabled:opacity-50 flex items-center justify-center gap-1.5 sm:gap-2"
              >
                {addingFunds ? (
                  <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <CreditCard className="w-3 h-3 sm:w-4 sm:h-4" />
                    <span className="text-xs sm:text-sm">Pay with Stripe</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => setShowAddFunds(false)}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-100"
              >
                Cancel
              </button>
            </div>
          </form>
        </motion.div>
      )}

      {/* Transactions */}
      <div>
        <h3 className="text-base sm:text-lg font-semibold mb-3 sm:mb-4">Transaction History</h3>
        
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
                className="flex items-center justify-between p-3 sm:p-4 border border-gray-200 rounded-lg hover:bg-gray-50"
              >
                <div className="flex items-center space-x-3">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    tx.type === 'deposit' ? 'bg-green-100' : 'bg-red-100'
                  }`}>
                    {tx.type === 'deposit' ? (
                      <TrendingUp className="w-5 h-5 text-green-600" />
                    ) : (
                      <TrendingDown className="w-5 h-5 text-red-600" />
                    )}
                  </div>
                  <div>
                    <p className="font-semibold text-xs sm:text-sm">{tx.description || tx.type}</p>
                    <p className="text-xs text-gray-500">
                      {new Date(tx.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <span className={`text-sm font-semibold ${
                  tx.type === 'deposit' ? 'text-green-600' : 'text-red-600'
                }`}>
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
