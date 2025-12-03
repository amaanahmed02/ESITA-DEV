
"use client";

import type { User, UserRole } from '@/types';
import React, { createContext, useContext, useState, ReactNode, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';

interface AuthContextType {
  user: User | null;
  role: UserRole | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<UserRole | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const storedUserJson = localStorage.getItem('mock-user-profile');
    if (storedUserJson) {
      try {
        const storedUser = JSON.parse(storedUserJson);
        setUser(storedUser);
        setRole(storedUser.role);
      } catch (e) {
        localStorage.removeItem('mock-user-profile');
      }
    }
    setIsLoading(false);
  }, []);

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    
    // Simplified: any login attempt is treated as a successful faculty login.
    const appUser: User = {
      id: `user-${Date.now()}`,
      name: email.split('@')[0],
      email: email,
      role: 'Faculty', // Always log in as Faculty/Admin
      institution: 'Tech University',
      department: 'Architecture',
      academicYear: '2024-2025',
      semester: '5',
      semesterType: 'Odd',
    };

    localStorage.setItem('mock-user-profile', JSON.stringify(appUser));
    setUser(appUser);
    setRole(appUser.role);
    router.push('/dashboard');
    setIsLoading(false);
  };

  const logout = async () => {
    setIsLoading(true);
    localStorage.removeItem('mock-user-profile');
    setUser(null);
    setRole(null);
    router.push('/login');
    setIsLoading(false);
  };

  const authContextValue = useMemo(() => ({
    user,
    role,
    isLoading,
    login,
    logout,
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }), [user, role, isLoading]);


  return (
    <AuthContext.Provider value={authContextValue}>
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
