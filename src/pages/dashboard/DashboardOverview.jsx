import { motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { supabase } from '../../lib/supabase';
import { useState, useEffect } from 'react';
import { Package, ShoppingBag, Heart, Clock } from 'lucide-react';

export function DashboardOverview() {
  const { user } = useAuth();
  const { cartItems } = useCart();
  const { wishlistItems, loading: wishlistLoading } = useWishlist();
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    
    fetchOrders();

    // Real-time subscription for orders
    const ordersSub = supabase
      .channel(`overview-orders-${user.id}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'orders', filter: `user_id=eq.${user.id}` },
        () => fetchOrders()
      )
      .subscribe();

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
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(5);
      if (error) throw error;
      setOrders(data || []);
    } catch (err) {
      console.error('Fetch orders error:', err);
    } finally {
      setOrdersLoading(false);
    }
  };

  const pendingOrders = orders.filter(o => o.status === 'pending' || o.status === 'processing');

  const stats = [
    { label: 'Orders', value: orders.length, icon: Package, color: 'bg-blue-500' },
    { label: 'Cart', value: cartItems.reduce((t, i) => t + i.quantity, 0), icon: ShoppingBag, color: 'bg-green-500' },
    { label: 'Pending', value: pendingOrders.length, icon: Clock, color: 'bg-yellow-500' },
    { label: 'Wishlist', value: wishlistItems.length, icon: Heart, color: 'bg-red-500' },
  ];

  return (
    <div>
      <h2 className="text-lg sm:text-2xl font-serif mb-4 sm:mb-6">Account Overview</h2>
      
      {/* Stats Grid */}
      <div className="grid md:grid-cols-2 gap-3 sm:gap-6 mb-8">
        {stats.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={i}
              whileHover={{ boxShadow: '0 8px 24px rgba(0,0,0,0.08)', y: -2 }}
              className="border border-gray-200 rounded-lg p-4 sm:p-6"
            >
              <div className="flex items-center space-x-3 sm:space-x-4 mb-4">
                <div className={`w-12 h-12 sm:w-16 sm:h-16 ${stat.color} rounded-full flex items-center justify-center flex-shrink-0`}>
                  <Icon className="w-6 h-6 sm:w-8 sm:h-8 text-white" />
                </div>
                <div>
                  <p className="text-gray-600 text-xs sm:text-sm">{stat.label}</p>
                  <p className="text-2xl sm:text-3xl font-serif font-bold">{stat.value}</p>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Recent Orders */}
      <div>
        <h3 className="text-base sm:text-lg font-semibold mb-3 sm:mb-4">Recent Orders</h3>
        {ordersLoading ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-black mx-auto"></div>
          </div>
        ) : orders.length === 0 ? (
          <div className="text-center py-8 bg-gray-50 rounded-lg">
            <p className="text-gray-500">No orders yet</p>
          </div>
        ) : (
          <div className="space-y-3">
            {orders.slice(0, 5).map((order) => (
              <div key={order.id} className="flex items-center justify-between p-3 sm:p-4 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-semibold text-sm">{order.tracking_number}</p>
                  <p className="text-xs text-gray-500">${parseFloat(order.total_amount).toFixed(2)}</p>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-medium capitalize ${
                  order.status === 'delivered' ? 'bg-green-100 text-green-800' :
                  order.status === 'shipped' ? 'bg-blue-100 text-blue-800' :
                  order.status === 'processing' ? 'bg-yellow-100 text-yellow-800' :
                  'bg-gray-100 text-gray-800'
                }`}>
                  {order.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
