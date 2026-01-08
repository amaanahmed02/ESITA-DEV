
"use client";

import type { User, UserRole } from '@/types';
import React, { createContext, useContext, useState, ReactNode, useEffect, useMemo, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { addMockUser, getUserByEmail, addMockStudent, mockStudents } from '@/data/mock';
import { useToast } from '@/hooks/use-toast';

interface AuthContextType {
  user: User | null;
  role: UserRole | null;
  isLoading: boolean; // This is for the initial load check, not for login/signup actions
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  signup: (userData: Omit<User, 'id'> & {password: string}) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true); // For initial page load check
  const router = useRouter();
  const { toast } = useToast();

  useEffect(() => {
    // Check for a logged-in user in localStorage on initial load
    try {
      const storedUserJson = localStorage.getItem('mock-user-profile');
      if (storedUserJson) {
        const storedUser = JSON.parse(storedUserJson);
        setUser(storedUser);
      }
    } catch (e) {
      console.error("Failed to parse user from localStorage", e);
      localStorage.removeItem('mock-user-profile');
    } finally {
      setIsLoading(false);
    }
  }, []);
  
  const signup = useCallback(async (userData: Omit<User, 'id'> & {password: string}) => {
    const { password, role, ...newUserProfile } = userData;

    if (!role) {
      throw new Error("Role is not specified.");
    }
    
    // This is a mock API call, so we'll just check our mock data
    if (getUserByEmail(newUserProfile.email || '')) {
      throw new Error("A user with this email already exists.");
    }

    const newUser: User = {
        id: `user-${Date.now()}`,
        role: role,
        ...newUserProfile
    };
    
    addMockUser(newUser, password);

    // If the user is a student, also create a student record
    if (role === 'Student' && newUser.email) {
        const rollNo = newUser.email.split('@')[0];
        const studentRecord = {
            name: newUser.name || '',
            email: newUser.email,
            rollNo: rollNo,
            userId: newUser.id,
        };
        // This assumes a function `addMockStudent` exists and can handle this.
        // It won't have academic year/session info yet, this might need adjustment.
        const studentToAdd = {
            id: `s${Date.now()}`,
            ...studentRecord,
            institution: newUser.institution || '',
            academicYear: '', // Or get from a form
            session: '',
            semester: ''
        };
        mockStudents.push(studentToAdd);
    }


    toast({
        title: "Account Created",
        description: "Your account has been created successfully. Please log in."
    });
    
    router.push('/login');
  }, [toast, router]);

  const login = useCallback(async (email: string, password: string) => {
    // Mock API call
    const foundUser = getUserByEmail(email);

    if (foundUser && foundUser.password === password) {
        const { password: _, ...userProfile } = foundUser;

        localStorage.setItem('mock-user-profile', JSON.stringify(userProfile));
        setUser(userProfile);
        router.push('/dashboard');
    } else {
        throw new Error("Invalid email or password.");
    }
  }, [router]);

  const logout = useCallback(() => {
    localStorage.removeItem('mock-user-profile');
    setUser(null);
    router.push('/login');
  }, [router]);

  const authContextValue = useMemo(() => ({
    user,
    role: user?.role || null,
    isLoading,
    login,
    logout,
    signup
  }), [user, isLoading, login, logout, signup]);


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
