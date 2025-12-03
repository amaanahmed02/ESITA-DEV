
"use client";

import type { User, UserRole } from '@/types';
import React, { createContext, useContext, useState, ReactNode, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { addMockStudent, mockStudents, getStudentByEmail } from '@/data/mock';

interface AuthContextType {
  user: User | null;
  role: UserRole | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  signup: (userData: Omit<User, 'id' | 'role'>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<UserRole | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  // Mock the initial auth check by looking for a user in localStorage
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
    
    // Check if the user is a registered student to determine role
    const studentRecord = getStudentByEmail(email.toLowerCase());
    const selectedRole: UserRole = studentRecord ? 'Student' : 'Admin';

    // If the user is found, use their stored data, otherwise create a default Admin profile
    const appUser: User = {
      id: studentRecord?.userId || `user-${Date.now()}`,
      name: studentRecord?.name || email.split('@')[0],
      email: email,
      role: selectedRole,
      institution: studentRecord?.institution || 'Mock University',
      department: studentRecord?.department || 'Mock Department',
      academicYear: studentRecord?.academicYear || '2023-2024',
      semester: studentRecord?.semester || '1',
      semesterType: studentRecord?.semesterType || 'Odd',
    };

    localStorage.setItem('mock-user-profile', JSON.stringify(appUser));
    setUser(appUser);
    setRole(selectedRole);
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

  const signup = async (userData: Omit<User, 'id' | 'role'>) => {
    setIsLoading(true);
    
    const appUser: User = {
      id: `user-${Date.now()}`,
      ...userData,
      role: 'Student', // Default all new signups to 'Student'
    };
    
    // Add them to the mock student list so they can log in as a student
    addMockStudent(appUser);
      
    localStorage.setItem('mock-user-profile', JSON.stringify(appUser));
    setUser(appUser);
    setRole(appUser.role);
    router.push('/dashboard');
    setIsLoading(false);
  };

  const authContextValue = useMemo(() => ({
    user,
    role,
    isLoading,
    login,
    logout,
    signup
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
