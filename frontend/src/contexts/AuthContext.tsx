import React, { createContext, useContext, useEffect, useState, useRef } from 'react';
import { User, AuthContextType } from '../types';
import { authService } from '../services/authService';
import { toast } from 'react-toastify';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: React.ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const hasCheckedAuth = useRef(false);
  const isCheckingAuth = useRef(false);

  useEffect(() => {
    // Only check auth status once when the app loads
    if (!hasCheckedAuth.current && !isCheckingAuth.current) {
      checkAuthStatus();
    }
  }, []);

  const checkAuthStatus = async () => {
    // Prevent multiple simultaneous auth checks
    if (isCheckingAuth.current) {
      return;
    }

    isCheckingAuth.current = true;
    hasCheckedAuth.current = true;

    try {
      const userData = await authService.getProfile();
      setUser(userData);
    } catch (error) {
      // User not authenticated or token expired
      setUser(null);
    } finally {
      setLoading(false);
      isCheckingAuth.current = false;
    }
  };

  const login = async (email: string, password: string) => {
    try {
      await authService.login(email, password);
      const userData = await authService.getProfile();
      setUser(userData);
      toast.success('Welcome back!');
    } catch (error: any) {
      const message = error.response?.data?.error || 'Login failed';
      toast.error(message);
      throw error;
    }
  };

  const signup = async (name: string, userId: string, email: string, password: string) => {
    try {
      await authService.signup(name, userId, email, password);
      toast.success('Account created successfully! Please login.');
    } catch (error: any) {
      const message = error.response?.data?.error || 'Signup failed';
      toast.error(message);
      throw error;
    }
  };

  const logout = async () => {
    try {
      await authService.logout();
      setUser(null);
      localStorage.removeItem('quizerrr_current_attempt');
      localStorage.removeItem('quizerrr_cached_history');
      // Reset auth check flags so user can login again
      hasCheckedAuth.current = false;
      isCheckingAuth.current = false;
      toast.success('Logged out successfully');
    } catch (error) {
      // Even if logout fails on server, clear local state
      setUser(null);
      localStorage.removeItem('quizerrr_current_attempt');
      localStorage.removeItem('quizerrr_cached_history');
      hasCheckedAuth.current = false;
      isCheckingAuth.current = false;
    }
  };

  const refreshToken = async (): Promise<boolean> => {
    try {
      await authService.refreshToken();
      return true;
    } catch (error) {
      setUser(null);
      hasCheckedAuth.current = false;
      isCheckingAuth.current = false;
      return false;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        signup,
        logout,
        refreshToken,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};