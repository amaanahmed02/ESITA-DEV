
"use client";

import type { User, UserRole, Student } from '@/types';
import React, { createContext, useContext, useState, ReactNode, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { addMockStudent, getStudentByEmail, mockUsers, addMockUser, getUserByEmail } from '@/data/mock';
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
  
  const signup = async (userData: Omit<User, 'id' | 'role'> & {password: string}) => {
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
      return;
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
  };

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    
    // Admin login check remains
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
          semesterType: 'Odd',
        };
        localStorage.setItem('mock-user-profile', JSON.stringify(adminUser));
        setUser(adminUser);
        setRole(adminUser.role);
        router.push('/dashboard');
        setIsLoading(false);
        return;
    }

    const foundUser = getUserByEmail(email);

    // In a real app, we'd check a hashed password. Here we check the mock password.
    if (foundUser && foundUser.password === password) {
        const { password: userPassword, ...userProfile } = foundUser;
        localStorage.setItem('mock-user-profile', JSON.stringify(userProfile));
        setUser(userProfile);
        setRole(userProfile.role);
        router.push('/dashboard');
    } else {
        throw new Error("Invalid email or password.");
    }
    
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
