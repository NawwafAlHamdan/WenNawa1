'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface AuthState {
  isAuthenticated: boolean | null;
  token: string | null;
  isLoading: boolean;
  error: string | null;
}

interface LayoutProps {
  children: React.ReactNode;
}

export default function AdminLayout({ children }: LayoutProps) {
  const [auth, setAuth] = useState<AuthState>({
    isAuthenticated: null,
    token: null,
    isLoading: true,
    error: null,
  });
  const router = useRouter();

  // Check authentication on mount
  useEffect(() => {
    const checkAuth = async () => {
      try {
        // Get token from localStorage or session storage
        const storedToken = localStorage.getItem('admin-token') || sessionStorage.getItem('admin-token');
        
        if (!storedToken) {
          setAuth({
            isAuthenticated: false,
            token: null,
            isLoading: false,
            error: 'No authentication token found',
          });
          return;
        }

        // Verify token with health endpoint (requires DEVELOPER_TOKEN)
        const response = await fetch('/api/health', {
          headers: {
            'Authorization': `Bearer ${storedToken}`,
          },
        });

        if (response.ok) {
          setAuth({
            isAuthenticated: true,
            token: storedToken,
            isLoading: false,
            error: null,
          });
        } else {
          // Token is invalid
          localStorage.removeItem('admin-token');
          sessionStorage.removeItem('admin-token');
          setAuth({
            isAuthenticated: false,
            token: null,
            isLoading: false,
            error: 'Invalid or expired token',
          });
        }
      } catch (error) {
        console.error('Auth check failed:', error);
        setAuth({
          isAuthenticated: false,
          token: null,
          isLoading: false,
          error: 'Authentication check failed',
        });
      }
    };

    checkAuth();
  }, []);

  // Handle token submission
  const handleTokenSubmit = async (token: string, rememberMe: boolean) => {
    setAuth(prev => ({ ...prev, isLoading: true, error: null }));
    
    try {
      // Test the token
      const response = await fetch('/api/health', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        // Store token based on remember preference
        if (rememberMe) {
          localStorage.setItem('admin-token', token);
        } else {
          sessionStorage.setItem('admin-token', token);
        }
        
        setAuth({
          isAuthenticated: true,
          token,
          isLoading: false,
          error: null,
        });
      } else {
        const errorData = await response.json().catch(() => ({ message: 'Invalid token' }));
        setAuth(prev => ({
          ...prev,
          isLoading: false,
          error: errorData.message || 'Invalid token',
        }));
      }
    } catch (error) {
      console.error('Token validation failed:', error);
      setAuth(prev => ({
        ...prev,
        isLoading: false,
        error: 'Failed to validate token',
      }));
    }
  };

  // Handle logout
  const handleLogout = () => {
    localStorage.removeItem('admin-token');
    sessionStorage.removeItem('admin-token');
    setAuth({
      isAuthenticated: false,
      token: null,
      isLoading: false,
      error: null,
    });
    router.push('/');
  };

  // Loading state
  if (auth.isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Checking authentication...</p>
        </div>
      </div>
    );
  }

  // Authentication required
  if (!auth.isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="max-w-md w-full bg-white rounded-lg shadow-md p-6">
          <div className="text-center mb-6">
            <h1 className="text-2xl font-bold text-gray-900">Admin Access</h1>
            <p className="text-gray-600 mt-2">Enter your developer token to continue</p>
          </div>

          <TokenForm onSubmit={handleTokenSubmit} error={auth.error} />

          <div className="mt-6 text-center">
            <Link
              href="/"
              className="text-sm text-blue-600 hover:text-blue-800 underline"
            >
              ← Back to homepage
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Authenticated - show admin layout
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Admin Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-8">
              <Link href="/admin" className="text-xl font-bold text-gray-900">
                Admin Dashboard
              </Link>
              <nav className="flex space-x-4">
                <Link
                  href="/admin"
                  className="text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium"
                >
                  Overview
                </Link>
                <Link
                  href="/admin/contacts"
                  className="text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium"
                >
                  Contacts
                </Link>
                <Link
                  href="/admin/newsletters"
                  className="text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium"
                >
                  Newsletters
                </Link>
                <Link
                  href="/admin/workshops"
                  className="text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium"
                >
                  Workshops
                </Link>
              </nav>
            </div>
            
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-500">
                Token: {auth.token?.substring(0, 8)}...
              </span>
              <button
                onClick={handleLogout}
                className="text-red-600 hover:text-red-800 text-sm font-medium"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        {children}
      </main>
    </div>
  );
}

// Token input form component
function TokenForm({
  onSubmit,
  error,
}: {
  onSubmit: (token: string, rememberMe: boolean) => void;
  error: string | null;
}) {
  const [token, setToken] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token.trim()) return;

    setIsSubmitting(true);
    await onSubmit(token.trim(), rememberMe);
    setIsSubmitting(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="token" className="block text-sm font-medium text-gray-700">
          Developer Token
        </label>
        <input
          id="token"
          type="password"
          value={token}
          onChange={(e) => setToken(e.target.value)}
          className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          placeholder="Enter your DEVELOPER_TOKEN"
          required
          autoComplete="current-password"
        />
      </div>

      <div className="flex items-center">
        <input
          id="remember-me"
          type="checkbox"
          checked={rememberMe}
          onChange={(e) => setRememberMe(e.target.checked)}
          className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
        />
        <label htmlFor="remember-me" className="ml-2 block text-sm text-gray-700">
          Remember me (stores token in localStorage)
        </label>
      </div>

      {error && (
        <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-md p-3">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={isSubmitting || !token.trim()}
        className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isSubmitting ? (
          <>
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
            Verifying...
          </>
        ) : (
          'Access Admin Dashboard'
        )}
      </button>
    </form>
  );
}