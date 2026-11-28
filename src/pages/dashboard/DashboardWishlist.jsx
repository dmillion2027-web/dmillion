import { motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { useWishlist } from '../../context/WishlistContext';
import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { Link } from 'react-router-dom';
import { Heart, Trash2, ShoppingBag } from 'lucide-react';

export function DashboardWishlist() {
  const { user } = useAuth();
  const { wishlistItems, loading: wishlistLoading, removeFromWishlist } = useWishlist();
  const [products, setProducts] = useState({});
  const [productsLoading, setProductsLoading] = useState(false);

  useEffect(() => {
    if (wishlistItems && wishlistItems.length > 0) {
      fetchProducts();
    }
  }, [wishlistItems]);

  const fetchProducts = async () => {
    if (!wishlistItems || wishlistItems.length === 0) return;
    try {
      setProductsLoading(true);
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .in('id', wishlistItems.map(w => w.product_id));
      if (error) throw error;
      
      const productsMap = {};
      data?.forEach(product => {
        productsMap[product.id] = product;
      });
      setProducts(productsMap);
    } catch (err) {
      console.error('Fetch products error:', err);
    } finally {
      setProductsLoading(false);
    }
  };

  const handleRemoveFromWishlist = async (productId) => {
    if (user) {
      await removeFromWishlist(productId);
    }
  };

  const isLoading = wishlistLoading || productsLoading;

  return (
    <div>
      <h2 className="text-lg sm:text-2xl font-serif mb-6">My Wishlist</h2>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <div className="w-8 h-8 border-4 border-[#e8d5b7] border-t-transparent rounded-full animate-spin" />
        </div>
      ) : wishlistItems.length === 0 ? (
        <div className="border border-gray-200 rounded-lg p-8 text-center">
          <motion.div
            animate={{ y: [0, -6, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <Heart className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          </motion.div>
          <p className="text-gray-600 mb-4">Your wishlist is empty</p>
          <Link
            to="/collection"
            className="inline-block px-6 py-2 bg-[#e8d5b7] text-black rounded-full text-sm font-medium"
          >
            Browse Collection
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {wishlistItems.map((item) => {
            const product = products[item.product_id];
            if (!product) return null;

            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{ y: -4, boxShadow: '0 8px 24px rgba(0,0,0,0.08)' }}
                className="border border-gray-200 rounded-lg overflow-hidden"
              >
                <Link to={`/product/${product.id}`} className="block relative h-48 bg-gray-100 overflow-hidden">
                  {product.image_url && (
                    <img
                      src={product.image_url}
                      alt={product.name}
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                    />
                  )}
                  <div className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-2">
                    <Heart className="w-4 h-4 fill-current" />
                  </div>
                </Link>

                <div className="p-4">
                  <Link
                    to={`/product/${product.id}`}
                    className="block mb-2 hover:text-[#e8d5b7] transition-colors"
                  >
                    <h3 className="font-semibold text-sm line-clamp-2">{product.name}</h3>
                  </Link>

                  <p className="text-gray-600 text-xs mb-3 line-clamp-2">
                    {product.description}
                  </p>

                  <div className="flex items-center justify-between mb-4">
                    <span className="text-lg font-serif font-bold">
                      ${parseFloat(product.price).toFixed(2)}
                    </span>
                    {product.original_price && (
                      <span className="text-xs text-gray-500 line-through">
                        ${parseFloat(product.original_price).toFixed(2)}
                      </span>
                    )}
                  </div>

                  <div className="flex gap-2">
                    <Link
                      to={`/product/${product.id}`}
                      className="flex-1 flex items-center justify-center space-x-1 px-3 py-2 bg-[#e8d5b7] text-black rounded-lg text-xs font-medium hover:bg-[#d4c1a3] transition-colors"
                    >
                      <ShoppingBag className="w-4 h-4" />
                      <span>View</span>
                    </Link>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => handleRemoveFromWishlist(product.id)}
                      className="flex items-center justify-center px-3 py-2 border border-red-200 bg-red-50 hover:bg-red-100 text-red-500 rounded-lg text-xs font-medium transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
