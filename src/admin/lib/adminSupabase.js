import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const serviceKey = import.meta.env.VITE_SUPABASE_SERVICE_KEY;

// Admin client uses service key - bypasses RLS for full access
// Singleton pattern to prevent multiple instances
let adminSupabaseInstance = null;

function getAdminSupabase() {
  if (!adminSupabaseInstance) {
    adminSupabaseInstance = createClient(supabaseUrl, serviceKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
      global: {
        headers: {
          // Disable HTTP caching - force fresh data
          'Cache-Control': 'no-cache, no-store, must-revalidate',
          'Pragma': 'no-cache',
          'Expires': '0',
        },
      },
      // Suppress passive event listener warnings
      realtime: {
        params: {
          eventsPerSecond: 10,
        },
        // Disable touch events that cause passive listener warnings
        ignorePhx: false,
      },
    });

    // Suppress passive event listener warnings from browser console
    if (typeof window !== 'undefined') {
      const originalAddEventListener = window.addEventListener;
      window.addEventListener = function(type, listener, options) {
        if (typeof options === 'object' && options !== null) {
          options.passive = false;
        }
        return originalAddEventListener.call(this, type, listener, options);
      };
    }
  }
  return adminSupabaseInstance;
}

export const adminSupabase = getAdminSupabase();
