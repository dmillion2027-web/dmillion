import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { Link } from 'react-router-dom';
import { 
  Package, Truck, Box, CheckCircle, Clock, X, AlertTriangle
} from 'lucide-react';

export function DashboardOrders() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [statusChanged, setStatusChanged] = useState(null);
  const [cancellingOrderId, setCancellingOrderId] = useState(null);
  const [cancelConfirm, setCancelConfirm] = useState(null);

  useEffect(() => {
    if (!user) return;

    fetchOrders();

    // Setup real-time subscription
    const ordersSub = supabase
      .channel(`orders-${user.id}`)
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'orders', filter: `user_id=eq.${user.id}` },
        (payload) => {
          setStatusChanged(payload.new.id);
          setTimeout(() => setStatusChanged(null), 4000);
          setOrders(prev =>
            prev.map(o => o.id === payload.new.id ? payload.new : o)
          );
          setTimeout(() => fetchOrders(), 500);
        }
      )
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'orders', filter: `user_id=eq.${user.id}` },
        () => fetchOrders()
      )
      .on(
        'postgres_changes',
        { event: 'DELETE', schema: 'public', table: 'orders', filter: `user_id=eq.${user.id}` },
        () => fetchOrders()
      )
      .subscribe();

    // Cleanup subscription on unmount
    return () => {
      supabase.removeChannel(ordersSub);
    };
  }, [user]);

  const fetchOrders = async () => {
    if (!user) return;
    try {
      setOrdersLoading(true);
      const { data, error } = await supabase
        .from('orders')
        .select('*, order_items(*)')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });
      if (error) throw error;
      setOrders(data || []);
    } catch (err) {
      console.error('Fetch orders error:', err);
      setOrders([]);
    } finally {
      setOrdersLoading(false);
    }
  };

  const handleCancelOrder = async (orderId) => {
    setCancellingOrderId(orderId);
    try {
      const { error } = await supabase
        .from('orders')
        .update({ status: 'cancelled', updated_at: new Date().toISOString() })
        .eq('id', orderId)
        .eq('user_id', user.id);
      if (error) throw error;
      setOrders(prev =>
        prev.map(o => o.id === orderId ? { ...o, status: 'cancelled' } : o)
      );
      setCancelConfirm(null);
      // Force refetch after short delay to ensure real-time consistency
      setTimeout(() => fetchOrders(), 300);
    } catch (err) {
      console.error('Cancel order error:', err);
    } finally {
      setCancellingOrderId(null);
    }
  };

  const getOrderStatusSteps = (status) => {
    const steps = ['pending', 'processing', 'shipped', 'delivered'];
    const currentIdx = steps.indexOf(status);
    return steps.map((s, i) => ({ label: s, completed: i <= currentIdx }));
  };

  return (
    <div>
      {/* Cancel Confirm Modal */}
      <AnimatePresence>
        {cancelConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center px-4"
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              className="bg-white rounded-2xl p-8 shadow-2xl max-w-sm w-full"
            >
              <div className="text-center mb-6">
                <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <AlertTriangle className="w-8 h-8 text-red-500" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Cancel Order?</h3>
                <p className="text-gray-600 text-sm">
                  This cannot be undone. Your order will be cancelled immediately.
                </p>
              </div>
              <div className="flex space-x-3">
                <button
                  onClick={() => setCancelConfirm(null)}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 text-sm font-medium"
                >
                  Keep Order
                </button>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleCancelOrder(cancelConfirm)}
                  disabled={cancellingOrderId === cancelConfirm}
                  className="flex-1 px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg text-sm font-medium disabled:opacity-50 flex items-center justify-center"
                >
                  {cancellingOrderId === cancelConfirm ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    'Yes, Cancel'
                  )}
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg sm:text-2xl font-serif">My Orders</h2>
        <div className="flex items-center space-x-2 text-xs text-gray-500">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
          <span>Live updates active</span>
        </div>
      </div>

      {ordersLoading ? (
        <div className="flex justify-center py-12">
          <div className="w-8 h-8 border-4 border-[#e8d5b7] border-t-transparent rounded-full animate-spin" />
        </div>
      ) : orders.length === 0 ? (
        <div className="border border-gray-200 rounded-lg p-8 text-center">
          <motion.div
            animate={{ y: [0, -6, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          </motion.div>
          <p className="text-gray-600 mb-4">No orders yet</p>
          <Link
            to="/collection"
            className="inline-block px-6 py-2 bg-[#e8d5b7] text-black rounded-full text-sm font-medium"
          >
            Browse Collection
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map(order => (
            <motion.div
              key={order.id}
              animate={
                statusChanged === order.id
                  ? {
                      scale: [1, 1.02, 1],
                      boxShadow: [
                        '0 0 0 0 rgba(232,213,183,0)',
                        '0 0 0 8px rgba(232,213,183,0.4)',
                        '0 0 0 0 rgba(232,213,183,0)'
                      ]
                    }
                  : {}
              }
              transition={{ duration: 0.8 }}
              whileHover={{ y: -2, boxShadow: '0 8px 24px rgba(0,0,0,0.08)' }}
              className={`border rounded-lg p-6 relative overflow-hidden ${
                order.status === 'cancelled'
                  ? 'border-red-200 bg-red-50/30'
                  : 'border-gray-200'
              }`}
            >
              {statusChanged === order.id && (
                <motion.div
                  initial={{ opacity: 0.6 }}
                  animate={{ opacity: 0 }}
                  transition={{ duration: 1.5 }}
                  className="absolute inset-0 bg-[#e8d5b7]/20 pointer-events-none"
                />
              )}

              <div className="flex items-start justify-between mb-4">
                <div>
                  <p className="font-semibold">Order #{order.tracking_number}</p>
                  <p className="text-sm text-gray-500">
                    {new Date(order.created_at).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex flex-col items-end space-y-2">
                  <span
                    className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium capitalize ${
                      order.status === 'delivered'
                        ? 'bg-green-100 text-green-700'
                        : order.status === 'shipped'
                        ? 'bg-blue-100 text-blue-700'
                        : order.status === 'processing'
                        ? 'bg-yellow-100 text-yellow-700'
                        : order.status === 'cancelled'
                        ? 'bg-red-100 text-red-600'
                        : 'bg-gray-100 text-gray-700'
                    }`}
                  >
                    {statusChanged === order.id && (
                      <span className="w-1.5 h-1.5 bg-current rounded-full animate-pulse mr-1" />
                    )}
                    {order.status}
                  </span>
                  <p className="text-lg font-serif">
                    ${parseFloat(order.total_amount).toLocaleString()}
                  </p>
                  {(order.status === 'pending' || order.status === 'processing') && (
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => setCancelConfirm(order.id)}
                      className="flex items-center space-x-1 px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-500 rounded-lg text-xs font-medium border border-red-200"
                    >
                      <X className="w-3 h-3" />
                      <span>Cancel Order</span>
                    </motion.button>
                  )}
                </div>
              </div>

              {order.status !== 'cancelled' ? (
                <div className="mt-4 mb-4">
                  <div className="flex items-center justify-between relative">
                    <div className="absolute left-0 right-0 top-5 h-0.5 bg-gray-200 z-0">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{
                          width: `${
                            (['pending', 'processing', 'shipped', 'delivered'].indexOf(
                              order.status
                            ) / 3) *
                            100
                          }%`
                        }}
                        transition={{ duration: 1, ease: 'easeOut' }}
                        className="h-full bg-[#e8d5b7]"
                      />
                    </div>
                    {getOrderStatusSteps(order.status).map((step, idx) => (
                      <div key={idx} className="flex flex-col items-center relative z-10">
                        <div
                          className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
                            step.completed
                              ? 'bg-[#e8d5b7] text-black'
                              : 'bg-gray-200 text-gray-400'
                          }`}
                        >
                          {step.label === 'pending' && <Clock className="w-5 h-5" />}
                          {step.label === 'processing' && <Box className="w-5 h-5" />}
                          {step.label === 'shipped' && <Truck className="w-5 h-5" />}
                          {step.label === 'delivered' && <CheckCircle className="w-5 h-5" />}
                        </div>
                        <p className="text-xs text-gray-600 mt-1 capitalize">{step.label}</p>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="text-center py-4 bg-red-50 rounded-lg border border-red-200 mb-4">
                  <p className="text-sm text-red-600 font-medium">Order Cancelled</p>
                </div>
              )}

              {order.order_items && order.order_items.length > 0 && (
                <div className="mt-4">
                  <h4 className="text-sm font-semibold mb-2">Items</h4>
                  <div className="space-y-2">
                    {order.order_items.map((item, idx) => (
                      <div key={idx} className="flex justify-between text-xs text-gray-600">
                        <span>{item.product_name} x {item.quantity}</span>
                        <span>${(item.price * item.quantity).toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="mt-4 pt-4 border-t border-gray-200">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Subtotal:</span>
                  <span>${(parseFloat(order.total_amount) * 0.95).toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm mt-1">
                  <span className="text-gray-600">Tax:</span>
                  <span>${(parseFloat(order.total_amount) * 0.05).toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm font-semibold mt-2">
                  <span>Total:</span>
                  <span>${parseFloat(order.total_amount).toFixed(2)}</span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
