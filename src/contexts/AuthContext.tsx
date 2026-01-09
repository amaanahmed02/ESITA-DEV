
"use client";

import type { User, UserRole } from '@/types';
import React, { createContext, useContext, useState, ReactNode, useEffect, useMemo, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { addMockUser, getUserByEmail, addMockStudent } from '@/data/mock'; // Changed import
import { useToast } from '@/hooks/use-toast';

// Extend the signup data type to include optional registerNumber
type SignupData = Omit<User, 'id'> & { 
  password: string;
  registerNumber?: string;
};

interface AuthContextType {
  user: User | null;
  role: UserRole | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void; // This will now be the "keep data" logout
  logoutAndClearData: () => void; // This is the "clear all" function
  signup: (userData: SignupData) => Promise<void>;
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
  
  const signup = useCallback(async (userData: SignupData) => {
    const { password, role, registerNumber, ...newUserProfile } = userData;

    if (!role) {
      throw new Error("Role is not specified.");
    }
    
    if (getUserByEmail(newUserProfile.email || '')) {
      throw new Error("A user with this email already exists.");
    }

    const newUser: User = {
        id: `user-${Date.now()}`,
        role: role,
        ...newUserProfile,
    };
    
    addMockUser(newUser, password);

    if (role === 'Student') {
        if (!registerNumber) {
            throw new Error("Register Number is required for student signup.");
        }
        
        const studentData = {
            name: newUser.name || '',
            email: newUser.email,
            rollNo: registerNumber,
            userId: newUser.id, // Ensure userId is linked
        };

        const studentFilters = {
            institution: newUser.institution || '',
            academicYear: newUser.academicYear || '',
            session: newUser.session || '',
            semester: newUser.semester || ''
        };
        
        // Use addMockStudent (singular) for direct, reliable saving
        addMockStudent(studentData, studentFilters);
    }

    toast({
        title: "Account Created",
        description: "Your account has been created successfully. Please log in."
    });
    
    router.push('/login');
  }, [toast, router]);

  const login = useCallback(async (email: string, password: string) => {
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
    // This function just logs the user out but keeps data.
    localStorage.removeItem('mock-user-profile');
    setUser(null);
    router.push('/login');
  }, [router]);


  const logoutAndClearData = useCallback(() => {
    // Clear all application data from localStorage
    localStorage.removeItem('mock-user-profile');
    localStorage.removeItem('mock-users-storage');
    localStorage.removeItem('mock-students-storage');
    localStorage.removeItem('mock-projects-storage');
    localStorage.removeItem('mock-activity-statuses-storage');
    localStorage.removeItem('mock-student-evaluations-storage');

    // Clear history for all users
    Object.keys(localStorage).forEach(key => {
        if (key.startsWith('recent-activity-history')) {
            localStorage.removeItem(key);
        }
    });

    setUser(null);
    // Force a reload to ensure all states are cleared
    window.location.href = '/login';
  }, []);

  const authContextValue = useMemo(() => ({
    user,
    role: user?.role || null,
    isLoading,
    login,
    logout,
    logoutAndClearData,
    signup
  }), [user, isLoading, login, logout, logoutAndClearData, signup]);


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
