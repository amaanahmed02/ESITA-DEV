
"use client";

import type { User, UserRole } from '@/types';
import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface AuthContextType {
  user: User | null;
  role: UserRole | null;
  isLoading: boolean;
  login: (email: string, password: string, role: UserRole) => Promise<void>;
  logout: () => Promise<void>;
  signup: (userData: Omit<User, 'id'> & { password?: string }) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<UserRole | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const checkSession = async () => {
      try {
        // In a real app, you might fetch '/api/auth/me' to check session
        // For now, we assume no persistent server-side session without an actual backend.
        // If you had an endpoint, it might look like:
        // const response = await fetch('/api/auth/me');
        // if (response.ok) {
        //   const sessionUser: User = await response.json();
        //   setUser(sessionUser);
        //   setRole(sessionUser.role);
        // }
      } catch (error) {
        console.error("Failed to check session:", error);
      } finally {
        setIsLoading(false);
      }
    };
    checkSession();
  }, []);

  const login = async (email: string, password: string, selectedRole: UserRole) => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, role: selectedRole }),
      });

      if (!response.ok) {
        let errorMessage = `Login failed: ${response.statusText}`;
        try {
          // Try to parse as JSON only if content type suggests it
          const contentType = response.headers.get("content-type");
          if (contentType && contentType.indexOf("application/json") !== -1) {
            const errorData = await response.json();
            errorMessage = errorData.message || errorMessage;
          }
        } catch (jsonError) {
          // If parsing JSON fails (e.g., it's HTML), stick with the statusText
          console.error("Could not parse error response as JSON:", jsonError);
        }
        throw new Error(errorMessage);
      }

      const loggedInUser: User = await response.json();
      setUser(loggedInUser);
      setRole(loggedInUser.role);
      router.push('/dashboard');
    } catch (error) {
      console.error("Login error:", error);
      setUser(null);
      setRole(null);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    setIsLoading(true);
    try {
      // Optional: await fetch('/api/auth/logout', { method: 'POST' });
    } catch (error) {
      console.error("Logout API call failed:", error);
    } finally {
      setUser(null);
      setRole(null);
      router.push('/login');
      setIsLoading(false);
    }
  };

  const signup = async (userDataWithPassword: Omit<User, 'id'> & { password?: string }) => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userDataWithPassword),
      });

      if (!response.ok) {
        let errorMessage = `Signup failed: ${response.statusText}`;
        try {
          const contentType = response.headers.get("content-type");
          if (contentType && contentType.indexOf("application/json") !== -1) {
            const errorData = await response.json();
            errorMessage = errorData.message || errorMessage;
          }
        } catch (jsonError) {
          console.error("Could not parse error response as JSON:", jsonError);
        }
        throw new Error(errorMessage);
      }

      const newUser: User = await response.json();
      setUser(newUser);
      setRole(newUser.role);
      router.push('/dashboard');
    } catch (error) {
      console.error("Signup error:", error);
      setUser(null);
      setRole(null);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthContext.Provider value={{ user, role, isLoading, login, logout, signup }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
