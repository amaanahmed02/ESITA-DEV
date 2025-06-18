"use client";

import type { User, UserRole } from '@/types';
import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { exampleAdminUser, exampleStudentUser } from '@/data/mock'; // Assuming mock users are here

interface AuthContextType {
  user: User | null;
  role: UserRole | null;
  isLoading: boolean;
  login: (email: string, role: UserRole) => Promise<void>; // Simplified login
  logout: () => void;
  signup: (userData: Omit<User, 'id' | 'email'> & {email: string}) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<UserRole | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    // Try to load user from localStorage (basic persistence for demo)
    try {
      const storedUser = localStorage.getItem('academiapro-user');
      if (storedUser) {
        const parsedUser: User = JSON.parse(storedUser);
        setUser(parsedUser);
        setRole(parsedUser.role);
      }
    } catch (error) {
      console.error("Failed to load user from localStorage", error);
      localStorage.removeItem('academiapro-user');
    }
    setIsLoading(false);
  }, []);

  const login = async (email: string, selectedRole: UserRole) => {
    setIsLoading(true);
    // Mock login: In a real app, this would call an API
    await new Promise(resolve => setTimeout(resolve, 500));
    let loggedInUser: User | null = null;

    if (selectedRole === 'Admin') {
      loggedInUser = { ...exampleAdminUser, email, id: 'admin-123' };
    } else if (selectedRole === 'Student') {
      loggedInUser = { ...exampleStudentUser, email, id: 'student-123' };
    }
    
    if (loggedInUser) {
      setUser(loggedInUser);
      setRole(loggedInUser.role);
      localStorage.setItem('academiapro-user', JSON.stringify(loggedInUser));
      router.push('/dashboard');
    } else {
      // Handle login failure (e.g., show error toast)
      console.error("Login failed: Invalid role or mock user not found");
    }
    setIsLoading(false);
  };

  const logout = () => {
    setUser(null);
    setRole(null);
    localStorage.removeItem('academiapro-user');
    router.push('/login');
  };

  const signup = async (userData: Omit<User, 'id'>) => {
    setIsLoading(true);
    // Mock signup
    await new Promise(resolve => setTimeout(resolve, 500));
    const newUser: User = {
      ...userData,
      id: `user-${Date.now()}`, // Simple unique ID
    };
    setUser(newUser);
    setRole(newUser.role);
    localStorage.setItem('academiapro-user', JSON.stringify(newUser));
    router.push('/dashboard');
    setIsLoading(false);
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
