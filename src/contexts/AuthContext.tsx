
"use client";

import type { User, UserRole, Student } from '@/types';
import React, { createContext, useContext, useState, ReactNode, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { addMockStudent, getStudentByEmail } from '@/data/mock';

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
  
  const signup = async (userData: Omit<User, 'id' | 'role'>) => {
    setIsLoading(true);

    const newUser: User = {
        id: `user-${Date.now()}`,
        role: 'Faculty', // All signups are for Faculty
        ...userData
    };
    
    // In a real app, you'd save this to a database.
    // For now, we just log them in directly.
    localStorage.setItem('mock-user-profile', JSON.stringify(newUser));
    setUser(newUser);
    setRole(newUser.role);
    router.push('/dashboard');
    setIsLoading(false);
  };

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    
    // Admin login check
    if (email === 'admin@example.com' && password === 'admin') {
         const adminUser: User = {
          id: 'user-admin-001',
          name: 'Dr. Admin',
          email: 'admin@example.com',
          role: 'Admin',
          institution: 'Global Tech University',
          department: 'Architecture & Design',
          academicYear: '2024-2025',
          semester: '5',
        };
        localStorage.setItem('mock-user-profile', JSON.stringify(adminUser));
        setUser(adminUser);
        setRole(adminUser.role);
        router.push('/dashboard');
        setIsLoading(false);
        return;
    }
    
    const existingStudent = getStudentByEmail(email.toLowerCase());

    if(existingStudent) {
        const studentUser: User = {
            id: existingStudent.userId || `user-s-${existingStudent.id}`,
            name: existingStudent.name,
            email: existingStudent.email || email,
            role: 'Student',
            institution: existingStudent.institution,
            department: existingStudent.department,
            academicYear: existingStudent.academicYear,
            semester: existingStudent.semester
        };
        if(!existingStudent.userId) existingStudent.userId = studentUser.id;
        if(!existingStudent.email) existingStudent.email = studentUser.email;

        localStorage.setItem('mock-user-profile', JSON.stringify(studentUser));
        setUser(studentUser);
        setRole(studentUser.role);
        router.push('/dashboard');
        setIsLoading(false);
        return;
    }

    // Default to Faculty login
    const appUser: User = {
      id: `user-fac-${Date.now()}`,
      name: email.split('@')[0],
      email: email,
      role: 'Faculty',
      institution: 'Tech University',
      department: 'Architecture',
      academicYear: '2024-2025',
      semester: '5',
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
