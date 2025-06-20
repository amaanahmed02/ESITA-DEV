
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
        // Simulating no persistent server-side session without a real backend.
        // In a real app with server-side sessions (e.g., HTTP-only cookies),
        // you might have an API endpoint like '/api/auth/session' to verify
        // the session and get user data.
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
        let errorMessage;
        try {
          const contentType = response.headers.get("content-type");
          if (contentType && contentType.indexOf("application/json") !== -1) {
            const errorData = await response.json();
            if (errorData.message) {
              errorMessage = errorData.message;
            }
          }
        } catch (jsonError) {
          console.error("Could not parse error response as JSON during error handling:", jsonError);
        }

        if (!errorMessage) {
          const status = response.status;
          let actualStatusText = response.statusText || "";
          
          if (status === 404) {
            if (!actualStatusText || actualStatusText.toLowerCase() === "no status text") {
              actualStatusText = "Not Found";
            }
            errorMessage = `Login failed: API endpoint not found (Status: ${status}, ${actualStatusText})`;
          } else if (status >= 500) {
             if (!actualStatusText || actualStatusText.toLowerCase() === "no status text") {
              actualStatusText = "Server Error";
            }
            errorMessage = `Login failed: Server error (Status: ${status}, ${actualStatusText})`;
          } else {
             if (!actualStatusText || actualStatusText.toLowerCase() === "no status text") {
              actualStatusText = "Client Error";
            }
            errorMessage = `Login failed (Status: ${status}, ${actualStatusText})`;
          }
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
      throw error; // Re-throw for the page component to handle
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    setIsLoading(true);
    try {
      // Optional: Call a backend endpoint to invalidate the session
      // await fetch('/api/auth/logout', { method: 'POST' });
    } catch (error) {
      console.error("Logout API call failed:", error);
      // Even if API call fails, proceed with client-side logout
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
        let errorMessage;
        try {
          const contentType = response.headers.get("content-type");
          if (contentType && contentType.indexOf("application/json") !== -1) {
            const errorData = await response.json();
            if (errorData.message) {
              errorMessage = errorData.message;
            }
          }
        } catch (jsonError) {
          console.error("Could not parse error response as JSON during error handling:", jsonError);
        }

        if (!errorMessage) {
          const status = response.status;
          let actualStatusText = response.statusText || "";

          if (status === 404) {
             if (!actualStatusText || actualStatusText.toLowerCase() === "no status text") {
              actualStatusText = "Not Found";
            }
            errorMessage = `Signup failed: API endpoint not found (Status: ${status}, ${actualStatusText})`;
          } else if (status >= 500) {
            if (!actualStatusText || actualStatusText.toLowerCase() === "no status text") {
              actualStatusText = "Server Error";
            }
            errorMessage = `Signup failed: Server error (Status: ${status}, ${actualStatusText})`;
          } else {
            if (!actualStatusText || actualStatusText.toLowerCase() === "no status text") {
              actualStatusText = "Client Error";
            }
            errorMessage = `Signup failed (Status: ${status}, ${actualStatusText})`;
          }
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
      throw error; // Re-throw for the page component to handle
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
