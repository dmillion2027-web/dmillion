import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import { Wallet, CreditCard, Check, AlertCircle, Loader } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { adminSupabase } from '../../admin/lib/adminSupabase';

export function WalletPayment({ userId, total, onPaymentSuccess, onPaymentError }) {
  const [paymentMethod, setPaymentMethod] = useState('wallet'); // 'wallet' or 'card'
  const [wallet, setWallet] = useState(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    fetchWallet();
  }, [userId]);

  const fetchWallet = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('wallets')
        .select('*')
        .eq('user_id', userId)
        .single();

      if (error) {
        // Create wallet if doesn't exist
        const { data: newWallet, error: createError } = await adminSupabase
          .from('wallets')
          .insert([{ user_id: userId, balance: 0.00 }])
          .select()
          .single();

        if (createError) throw createError;
        setWallet(newWallet);
      } else {
        setWallet(data);
      }
    } catch (err) {
      console.error('Error fetching wallet:', err);
      onPaymentError('Failed to load wallet. Please try card payment.');
    } finally {
      setLoading(false);
    }
  };

  const handleWalletPayment = async () => {
    setProcessing(true);
    try {
      const walletBalance = parseFloat(wallet?.balance || 0);
      
      if (walletBalance < total) {
        throw new Error(`Insufficient balance. You need $${(total - walletBalance).toFixed(2)} more.`);
      }

      // Deduct from wallet
      const { data, error } = await adminSupabase.rpc('update_wallet_balance', {
        p_user_id: userId,
        p_amount: -total,
        p_type: 'purchase',
        p_description: `Order payment - $${total.toFixed(2)}`,
        p_reference_id: `ORDER-${Date.now()}`
      });

      if (error) throw error;

      // Success - return wallet payment data
      onPaymentSuccess({
        id: `wallet_${Date.now()}`,
        payment_method: 'wallet_payment',
        amount: total,
        status: 'succeeded'
      });

    } catch (err) {
      console.error('Wallet payment error:', err);
      onPaymentError(err.message || 'Wallet payment failed. Please try again.');
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader className="w-8 h-8 animate-spin text-gray-400" />
      </div>
    );
  }

  const walletBalance = parseFloat(wallet?.balance || 0);
  const hasEnoughBalance = walletBalance >= total;

  return (
    <div className="space-y-6">
      {/* Payment Method Selection */}
      <div className="grid grid-cols-2 gap-4">
        {/* Wallet Option */}
        <motion.button
          type="button"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setPaymentMethod('wallet')}
          className={`p-4 rounded-xl border-2 transition-all ${
            paymentMethod === 'wallet'
              ? 'border-[#3d2415] bg-[#e8d5b7]/20'
              : 'border-gray-200 bg-white hover:border-gray-300'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <Wallet className="w-6 h-6" />
            {paymentMethod === 'wallet' && (
              <div className="w-5 h-5 bg-[#3d2415] rounded-full flex items-center justify-center">
                <Check className="w-3 h-3 text-white" />
              </div>
            )}
          </div>
          <p className="font-semibold text-left">Wallet</p>
          <p className="text-sm text-gray-600 text-left">
            Balance: ${walletBalance.toFixed(2)}
          </p>
        </motion.button>

        {/* Card Option */}
        <motion.button
          type="button"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setPaymentMethod('card')}
          className={`p-4 rounded-xl border-2 transition-all ${
            paymentMethod === 'card'
              ? 'border-[#3d2415] bg-[#e8d5b7]/20'
              : 'border-gray-200 bg-white hover:border-gray-300'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <CreditCard className="w-6 h-6" />
            {paymentMethod === 'card' && (
              <div className="w-5 h-5 bg-[#3d2415] rounded-full flex items-center justify-center">
                <Check className="w-3 h-3 text-white" />
              </div>
            )}
          </div>
          <p className="font-semibold text-left">Card</p>
          <p className="text-sm text-gray-600 text-left">Credit/Debit</p>
        </motion.button>
      </div>

      {/* Wallet Payment */}
      {paymentMethod === 'wallet' && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          {/* Balance Check */}
          {!hasEnoughBalance && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-xl flex items-start space-x-3">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="text-sm font-medium text-red-800">Insufficient Balance</p>
                <p className="text-xs text-red-600 mt-1">
                  You need ${(total - walletBalance).toFixed(2)} more. Please add funds or use card payment.
                </p>
              </div>
            </div>
          )}

          {/* Payment Summary */}
          <div className="p-4 bg-gray-50 rounded-xl space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Current Balance</span>
              <span className="font-semibold">${walletBalance.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Order Total</span>
              <span className="font-semibold">-${total.toFixed(2)}</span>
            </div>
            <div className="pt-2 border-t border-gray-200">
              <div className="flex justify-between">
                <span className="font-semibold">Remaining Balance</span>
                <span className={`font-serif text-lg ${hasEnoughBalance ? 'text-green-600' : 'text-red-600'}`}>
                  ${Math.max(0, walletBalance - total).toFixed(2)}
                </span>
              </div>
            </div>
          </div>

          {/* Pay Button */}
          <motion.button
            type="button"
            disabled={!hasEnoughBalance || processing}
            whileHover={{ scale: hasEnoughBalance && !processing ? 1.02 : 1 }}
            whileTap={{ scale: hasEnoughBalance && !processing ? 0.98 : 1 }}
            onClick={handleWalletPayment}
            className="w-full py-4 bg-[#3d2415] hover:bg-[#2d1a0f] text-white rounded-xl font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
          >
            {processing ? (
              <>
                <Loader className="w-5 h-5 animate-spin" />
                <span>Processing...</span>
              </>
            ) : (
              <>
                <Wallet className="w-5 h-5" />
                <span>Pay with Wallet - ${total.toFixed(2)}</span>
              </>
            )}
          </motion.button>
        </motion.div>
      )}

      {/* Card Payment - Show existing Stripe form */}
      {paymentMethod === 'card' && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 bg-gray-50 rounded-xl text-center text-sm text-gray-600"
        >
          Card payment will be shown here (existing Stripe form)
        </motion.div>
      )}
    </div>
  );
}
