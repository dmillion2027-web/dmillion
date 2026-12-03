import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { CartProvider } from './context/CartContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { WishlistProvider } from './context/WishlistContext';
import { ToastProvider } from './components/ui/Toast';
import { CustomCursor } from './components/ui/CustomCursor';
import { Header } from './components/ui/Header';
import { Footer } from './components/ui/Footer';
import { SchemaMarkup } from './components/SchemaMarkup';
import { SessionManager } from './components/SessionManager';
import { SupportChat } from './components/support/SupportChat';
import { Home } from './pages/Home';
import { CollectionPage } from './pages/CollectionPage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { CartPage } from './pages/CartPage';
import { TrackOrderPage } from './pages/TrackOrderPage';
import { LoginPage } from './pages/LoginPage';
import { DashboardLayout } from './pages/DashboardLayout';
import { DashboardOverview } from './pages/dashboard/DashboardOverview';
import { DashboardOrders } from './pages/dashboard/DashboardOrders';
import { DashboardWishlist } from './pages/dashboard/DashboardWishlist';
import { DashboardWallet } from './pages/dashboard/DashboardWallet';
import { DashboardAddresses } from './pages/dashboard/DashboardAddresses';
import { DashboardInbox } from './pages/dashboard/DashboardInbox';
import { DashboardSettings } from './pages/dashboard/DashboardSettings';
import { CheckoutPage } from './pages/CheckoutPage';
import { PaymentSuccessPage } from './pages/PaymentSuccessPage';
import { useCart } from './context/CartContext';
import './App.css';

function AppContent() {
  const { getCartItemCount } = useCart();
  const { user, userProfile } = useAuth();

  return (
    <Router>
      <SchemaMarkup />
      <CustomCursor />
      <SessionManager />
      <div className="flex flex-col min-h-screen">
        <Header cartItemCount={getCartItemCount()} />
        <main className="flex-grow">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/collection" element={<CollectionPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/product/:id" element={<ProductDetailPage />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/track-order" element={<TrackOrderPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/payment-success" element={<PaymentSuccessPage />} />
            
            {/* Dashboard nested routes */}
            <Route path="/dashboard" element={<DashboardLayout />}>
              <Route index element={<DashboardOverview />} />
              <Route path="orders" element={<DashboardOrders />} />
              <Route path="wishlist" element={<DashboardWishlist />} />
              <Route path="wallet" element={<DashboardWallet />} />
              <Route path="addresses" element={<DashboardAddresses />} />
              <Route path="inbox" element={<DashboardInbox />} />
              <Route path="settings" element={<DashboardSettings />} />
            </Route>
            
            <Route path="*" element={<Home />} />
          </Routes>
        </main>
        <Footer />
        
        {/* Support Chat - Show to everyone (logged in or not) */}
        <SupportChat 
          userId={user?.id} 
          userName={userProfile?.full_name || user?.email || 'Guest'} 
        />
      </div>
    </Router>
  );
}

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <WishlistProvider>
          <ToastProvider>
            <AppContent />
          </ToastProvider>
        </WishlistProvider>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;
