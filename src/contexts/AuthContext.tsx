
"use client";

import type { User, UserRole } from '@/types';
import React, { createContext, useContext, useState, ReactNode, useEffect, useMemo, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { addMockUser, getUserByEmail } from '@/data/mock';
import { useToast } from '@/hooks/use-toast';

interface AuthContextType {
  user: User | null;
  role: UserRole | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  signup: (userData: Omit<User, 'id' | 'role'> & {password: string}) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<UserRole | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const { toast } = useToast();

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
  
  const signup = useCallback(async (userData: Omit<User, 'id' | 'role'> & {password: string}) => {
    setIsLoading(true);
    
    // In a real app, password would be handled securely. Here we just exclude it from the stored user object.
    const { password, ...newUserProfile } = userData;

    // Check if user already exists
    if (getUserByEmail(newUserProfile.email || '')) {
      toast({
        title: "Signup Failed",
        description: "A user with this email already exists.",
        variant: "destructive"
      });
      setIsLoading(false);
      throw new Error("User already exists.");
    }

    const newUser: User = {
        id: `user-${Date.now()}`,
        role: 'Faculty', // All signups are for Faculty
        ...newUserProfile
    };
    
    // In a real app, you'd save this to a database with a hashed password.
    addMockUser(newUser, password);

    toast({
        title: "Account Created",
        description: "Your account has been created successfully. Please log in."
    });
    
    router.push('/login');
    setIsLoading(false);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [toast, router]);

  const login = useCallback(async (email: string, password: string) => {
    setIsLoading(true);

    const foundUser = getUserByEmail(email);

    if (foundUser && foundUser.password === password) {
        // Exclude password before saving to state and localStorage
        const { password: _, ...userProfile } = foundUser;

        localStorage.setItem('mock-user-profile', JSON.stringify(userProfile));
        setUser(userProfile);
        setRole(userProfile.role);
        router.push('/dashboard');
    } else {
        setIsLoading(false);
        throw new Error("Invalid email or password.");
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router]);

  const logout = useCallback(async () => {
    setIsLoading(true);
    localStorage.removeItem('mock-user-profile');
    setUser(null);
    setRole(null);
    router.push('/login');
    setIsLoading(false);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router]);

  const authContextValue = useMemo(() => ({
    user,
    role,
    isLoading,
    login,
    logout,
    signup
  }), [user, role, isLoading, login, logout, signup]);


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
