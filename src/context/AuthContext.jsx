import { createContext, useContext, useState, useEffect, useRef } from 'react';
import { supabase } from '../lib/supabase';

const AuthContext = createContext({});

// Token expiration time in seconds (24 hours)
const TOKEN_EXPIRATION_TIME = 24 * 60 * 60;

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sessionExpiry, setSessionExpiry] = useState(null);
  const expiryTimerRef = useRef(null);

  // Set up token expiration timer
  const setTokenExpiration = (session) => {
    if (!session) {
      // Clear any existing timer when session ends
      if (expiryTimerRef.current) {
        clearTimeout(expiryTimerRef.current);
        expiryTimerRef.current = null;
      }
      setSessionExpiry(null);
      localStorage.removeItem('dmillion_session_expiry');
      return;
    }

    // Get the actual token expiry from Supabase session (in seconds since epoch)
    // Add a buffer to ensure we expire before Supabase does
    const tokenExpiresAt = session.expires_at;
    
    if (tokenExpiresAt) {
      const expiryTime = tokenExpiresAt * 1000; // Convert to milliseconds
      setSessionExpiry(expiryTime);
      // Store expiry in localStorage so we can check it even if tab is closed
      localStorage.setItem('dmillion_session_expiry', expiryTime.toString());

      // Clear existing timer
      if (expiryTimerRef.current) {
        clearTimeout(expiryTimerRef.current);
      }

      // Calculate time until expiry
      const now = new Date().getTime();
      const timeUntilExpiry = expiryTime - now;

      if (timeUntilExpiry > 0) {
        // Set timer to log out user when token expires
        expiryTimerRef.current = setTimeout(() => {
          console.log('Session expired, logging out user');
          supabase.auth.signOut();
          setUser(null);
          localStorage.removeItem('dmillion_cart');
          localStorage.removeItem('dmillion_session_expiry');
          window.dispatchEvent(new Event('session-expired'));
        }, timeUntilExpiry);
      } else {
        // Token already expired, sign out immediately
        supabase.auth.signOut();
        setUser(null);
        localStorage.removeItem('dmillion_cart');
        localStorage.removeItem('dmillion_session_expiry');
        window.dispatchEvent(new Event('session-expired'));
      }
    } else {
      // No expiry info available, set default 24 hour expiry
      const expiryTime = new Date().getTime() + TOKEN_EXPIRATION_TIME * 1000;
      setSessionExpiry(expiryTime);
      localStorage.setItem('dmillion_session_expiry', expiryTime.toString());

      if (expiryTimerRef.current) {
        clearTimeout(expiryTimerRef.current);
      }

      expiryTimerRef.current = setTimeout(() => {
        console.log('Session expired, logging out user');
        supabase.auth.signOut();
        setUser(null);
        localStorage.removeItem('dmillion_cart');
        localStorage.removeItem('dmillion_session_expiry');
        window.dispatchEvent(new Event('session-expired'));
      }, TOKEN_EXPIRATION_TIME * 1000);
    }
  };

  useEffect(() => {
    // Check if stored session has expired (handles tab closed scenario)
    const checkStoredSessionExpiry = () => {
      const storedExpiry = localStorage.getItem('dmillion_session_expiry');
      if (storedExpiry) {
        const expiryTime = parseInt(storedExpiry, 10);
        const now = new Date().getTime();
        
        if (now > expiryTime) {
          // Session has expired while tab was closed
          console.log('Stored session expired, clearing auth');
          localStorage.removeItem('dmillion_session_expiry');
          localStorage.removeItem('dmillion_cart');
          supabase.auth.signOut();
          window.dispatchEvent(new Event('session-expired'));
          return true;
        }
      }
      return false;
    };

    // Check active sessions and sets the user
    supabase.auth.getSession().then(({ data: { session } }) => {
      // First check if stored session expired
      const sessionExpired = checkStoredSessionExpiry();
      
      if (!sessionExpired) {
        setUser(session?.user ?? null);
        setTokenExpiration(session);
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    // Listen for changes on auth state (sign in, sign out, etc.)
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setTokenExpiration(session);
      
      // Clear cart from localStorage when user signs out
      if (!session) {
        localStorage.removeItem('dmillion_cart');
        localStorage.removeItem('dmillion_session_expiry');
      }
    });

    return () => {
      subscription.unsubscribe();
      if (expiryTimerRef.current) {
        clearTimeout(expiryTimerRef.current);
      }
    };
  }, []);

  // Sign up with email and password
  const signUp = async (email, password, fullName) => {
    try {
      // Step 1: Create user in Supabase Auth
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
          }
        }
      });

      if (error) throw error;

      // Step 2: If user was created successfully, create profile and wallet
      if (data.user) {
        const userId = data.user.id;

        // Create profile
        const { error: profileError } = await supabase
          .from('profiles')
          .insert({
            id: userId,
            email: email,
            full_name: fullName || '',
          });

        if (profileError) {
          console.error('Error creating profile:', profileError);
          // Don't throw - user is already created, just log the error
        }

        // Create wallet
        const { error: walletError } = await supabase
          .from('wallets')
          .insert({
            user_id: userId,
            balance: 0.00,
          });

        if (walletError) {
          console.error('Error creating wallet:', walletError);
          // Don't throw - user is already created, just log the error
        }
      }

      return { data, error: null };
    } catch (error) {
      console.error('Error signing up:', error);
      return { data: null, error };
    }
  };

  // Sign in with email and password
  const signIn = async (email, password) => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      console.error('Error signing in:', error);
      return { data: null, error };
    }
  };

  const signOut = async () => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      // Clear localStorage cart and session expiry immediately
      localStorage.removeItem('dmillion_cart');
      localStorage.removeItem('dmillion_session_expiry');
      // Force a page-level cart reset by dispatching a custom event
      window.dispatchEvent(new Event('cart-clear'));
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  // Sign in with Google
  const signInWithGoogle = async () => {
    try {
      // Always redirect to custom domain
      const redirectUrl = 'https://dmillionluxury.ca/dashboard';
      
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: redirectUrl,
        },
      });

      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      console.error('Error signing in with Google:', error);
      return { data: null, error };
    }
  };

  const value = {
    user,
    loading,
    sessionExpiry,
    signUp,
    signIn,
    signOut,
    signInWithGoogle,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
