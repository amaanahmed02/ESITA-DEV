
"use client";

import type { User, UserRole } from '@/types';
import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { useRouter } from 'next/navigation';
// Mock users are no longer primary for login, but can be examples for API responses
// import { exampleAdminUser, exampleStudentUser } from '@/data/mock'; 

interface AuthContextType {
  user: User | null;
  role: UserRole | null;
  isLoading: boolean;
  login: (email: string, password: string, role: UserRole) => Promise<void>; // Password added
  logout: () => Promise<void>; // Made async for potential API call
  signup: (userData: Omit<User, 'id'> & { password?: string }) => Promise<void>; // Password added
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<UserRole | null>(null);
  const [isLoading, setIsLoading] = useState(true); // Start as true to check session
  const router = useRouter();

  useEffect(() => {
    // In a real app with server-side auth, you'd check for an existing session here.
    // This might involve an API call to an endpoint like '/api/auth/me' or '/api/auth/session'.
    // This endpoint would typically use a secure cookie (HttpOnly) to identify the user.
    // For this example, we'll assume no persistent session without a backend call.
    const checkSession = async () => {
      try {
        // const response = await fetch('/api/auth/me'); // Hypothetical endpoint
        // if (response.ok) {
        //   const sessionUser: User = await response.json();
        //   setUser(sessionUser);
        //   setRole(sessionUser.role);
        // } else {
        //   setUser(null);
        //   setRole(null);
        // }
      } catch (error) {
        console.error("Failed to check session:", error);
        // setUser(null);
        // setRole(null);
      } finally {
        setIsLoading(false);
      }
    };

    checkSession();
    // For now, as we don't have the /api/auth/me endpoint, we'll just stop loading.
    // If you implement the backend, uncomment and adapt the try-catch block above.
    setIsLoading(false); 
  }, []);

  const login = async (email: string, password: string, selectedRole: UserRole) => {
    setIsLoading(true);
    try {
      // Replace with your actual API endpoint for login
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, role: selectedRole }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Login failed');
      }

      const loggedInUser: User = await response.json();
      setUser(loggedInUser);
      setRole(loggedInUser.role);
      // No localStorage saving here; session would be managed by cookies or tokens from server
      router.push('/dashboard');
    } catch (error) {
      console.error("Login error:", error);
      setUser(null);
      setRole(null);
      // You might want to show a toast notification for the error
      throw error; // Re-throw to be caught by the calling component (e.g., LoginPage)
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    setIsLoading(true);
    try {
      // Optional: Call a backend endpoint to invalidate the session/token
      // await fetch('/api/auth/logout', { method: 'POST' });
    } catch (error) {
      console.error("Logout API call failed:", error);
      // Continue with client-side logout even if API fails
    } finally {
      setUser(null);
      setRole(null);
      // No localStorage removal here
      router.push('/login');
      setIsLoading(false);
    }
  };

  const signup = async (userDataWithPassword: Omit<User, 'id'> & { password?: string }) => {
    setIsLoading(true);
    try {
      // Replace with your actual API endpoint for signup
      const response = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userDataWithPassword), // Send all data including password
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Signup failed');
      }

      const newUser: User = await response.json();
      setUser(newUser);
      setRole(newUser.role);
      // No localStorage saving
      router.push('/dashboard');
    } catch (error) {
      console.error("Signup error:", error);
      setUser(null);
      setRole(null);
      // You might want to show a toast notification for the error
      throw error; // Re-throw to be caught by the calling component (e.g., SignupPage)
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
