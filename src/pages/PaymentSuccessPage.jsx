import { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { motion } from 'framer-motion';
import { Check } from 'lucide-react';

export function PaymentSuccessPage() {
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('Processing payment...');

  useEffect(() => {
    const processPayment = async () => {
      try {
        // Check if payment was successful
        const paymentSuccess = searchParams.get('payment') === 'success';
        const sessionId = searchParams.get('session_id');

        if (!paymentSuccess || !user) {
          setMessage('Payment cancelled or invalid');
          setTimeout(() => navigate('/dashboard/wallet'), 2000);
          return;
        }

        // Get payment amount from sessionStorage (set before redirect)
        const paymentData = JSON.parse(sessionStorage.getItem('walletPayment') || '{}');
        const amount = paymentData.amount;

        if (!amount) {
          setMessage('Payment amount not found');
          setTimeout(() => navigate('/dashboard/wallet'), 2000);
          return;
        }

        // Update wallet balance
        const { data: existingWallet, error: fetchError } = await supabase
          .from('wallets')
          .select('*')
          .eq('user_id', user.id)
          .single();

        if (fetchError && fetchError.code !== 'PGRST116') throw fetchError;

        let newBalance;
        let walletId;

        if (existingWallet) {
          walletId = existingWallet.id;
          newBalance = existingWallet.balance + amount;
          const { error } = await supabase
            .from('wallets')
            .update({ balance: newBalance })
            .eq('user_id', user.id);
          if (error) throw error;
        } else {
          newBalance = amount;
          const { data: newWallet, error } = await supabase
            .from('wallets')
            .insert([{ user_id: user.id, balance: amount }])
            .select()
            .single();
          if (error) throw error;
          walletId = newWallet.id;
        }

        // Create transaction record
        const { error: transactionError } = await supabase
          .from('wallet_transactions')
          .insert([{
            wallet_id: walletId,
            user_id: user.id,
            type: 'deposit',
            amount: amount,
            balance_after: newBalance
          }]);

        if (transactionError) throw transactionError;

        setMessage(`✅ Successfully added $${amount.toFixed(2)} to your wallet!`);
        
        // Clear session storage
        sessionStorage.removeItem('walletPayment');

        // Redirect to wallet after 2 seconds
        setTimeout(() => navigate('/dashboard/wallet'), 2000);
      } catch (err) {
        console.error('Payment processing error:', err);
        setMessage('Error updating wallet. Please contact support.');
        setTimeout(() => navigate('/dashboard/wallet'), 3000);
      } finally {
        setLoading(false);
      }
    };

    processPayment();
  }, [user, searchParams, navigate]);

  return (
    <div className="min-h-screen pt-20 bg-gradient-to-b from-stone-50 to-white flex items-center justify-center">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="text-center max-w-md px-6"
      >
        {loading ? (
          <>
            <div className="w-16 h-16 bg-[#e8d5b7] rounded-full flex items-center justify-center mx-auto mb-6 animate-pulse">
              <div className="w-8 h-8 border-4 border-black border-t-transparent rounded-full animate-spin" />
            </div>
            <p className="text-lg text-gray-600">{message}</p>
          </>
        ) : (
          <>
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 200, damping: 15 }}
              className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6"
            >
              <Check className="w-10 h-10 text-green-600" />
            </motion.div>
            <p className="text-lg text-gray-600">{message}</p>
            <p className="text-sm text-gray-500 mt-4">Redirecting to wallet...</p>
          </>
        )}
      </motion.div>
    </div>
  );
}
