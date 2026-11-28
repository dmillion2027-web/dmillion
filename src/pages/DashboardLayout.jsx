import { motion } from 'framer-motion';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  User, Package, Heart, MapPin, Settings, LogOut, Inbox, Wallet, Menu, X
} from 'lucide-react';
import { useState } from 'react';

export function DashboardLayout() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (!user) {
    navigate('/login');
    return null;
  }

  const menuItems = [
    { name: 'Overview', icon: User, path: '/dashboard' },
    { name: 'My Orders', icon: Package, path: '/dashboard/orders' },
    { name: 'Wishlist', icon: Heart, path: '/dashboard/wishlist' },
    { name: 'My Wallet', icon: Wallet, path: '/dashboard/wallet' },
    { name: 'Addresses', icon: MapPin, path: '/dashboard/addresses' },
    { name: 'Inbox', icon: Inbox, path: '/dashboard/inbox' },
    { name: 'Account Settings', icon: Settings, path: '/dashboard/settings' },
  ];

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  const isActive = (path) => {
    return location.pathname === path;
  };

  return (
    <div className="min-h-screen pt-20 bg-gradient-to-br from-stone-50 to-stone-100">
      <div className="container mx-auto px-4 sm:px-6 py-8 sm:py-12 max-w-7xl">
        
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-lg sm:text-2xl md:text-3xl font-serif mb-1 sm:mb-2">
                Welcome back, {user.user_metadata?.full_name || user.email}!
              </h1>
              <p className="text-sm text-gray-600">Manage your account and orders</p>
            </div>
            <button
              onClick={handleSignOut}
              className="mt-4 md:mt-0 inline-flex items-center space-x-2 px-4 py-2 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg transition-colors text-sm font-medium"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </div>
        </motion.div>

        <div className="grid lg:grid-cols-5 gap-6">
          {/* Sidebar */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="lg:col-span-1"
          >
            {/* Mobile Menu Toggle */}
            <div className="lg:hidden mb-4">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="w-full flex items-center justify-between p-3 bg-white rounded-lg border border-gray-200"
              >
                <span className="font-semibold text-sm">Menu</span>
                {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>

            {/* Sidebar */}
            <motion.div
              className={`bg-white rounded-lg shadow-sm border border-gray-100 p-4 sm:p-6 ${
                sidebarOpen ? 'block' : 'hidden lg:block'
              }`}
              initial={false}
              animate={{ height: sidebarOpen ? 'auto' : 'auto' }}
            >
              <h3 className="text-sm sm:text-lg font-serif mb-3 sm:mb-4">Dashboard Menu</h3>
              <nav className="space-y-1 sm:space-y-2">
                {menuItems.map((item) => {
                  const Icon = item.icon;
                  const active = isActive(item.path);
                  return (
                    <motion.button
                      key={item.path}
                      onClick={() => {
                        navigate(item.path);
                        setSidebarOpen(false);
                      }}
                      whileHover={{ x: 4 }}
                      whileTap={{ scale: 0.97 }}
                      className={`w-full flex items-center space-x-2 sm:space-x-3 px-3 sm:px-4 py-2 sm:py-3 rounded-lg transition-colors text-xs sm:text-sm ${
                        active
                          ? 'bg-[#e8d5b7] text-black font-semibold'
                          : 'text-gray-700 hover:bg-stone-50'
                      }`}
                    >
                      <Icon className="w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0" />
                      <span>{item.name}</span>
                    </motion.button>
                  );
                })}
              </nav>
            </motion.div>
          </motion.div>

          {/* Content */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
            className="lg:col-span-4"
          >
            <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-4 sm:p-6 md:p-8">
              <Outlet />
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
