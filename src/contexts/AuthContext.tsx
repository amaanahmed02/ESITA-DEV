
"use client";

import type { User, UserRole } from '@/types';
import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { mockStudents, exampleAdminUser, exampleStudentUser } from '@/data/mock'; // For mock login

interface AuthContextType {
  user: User | null;
  role: UserRole | null;
  isLoading: boolean;
  login: (email: string, password: string, role: UserRole) => Promise<void>;
  logout: () => Promise<void>;
  signup: (userData: Omit<User, 'id'> & { password?: string }) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const LOCAL_STORAGE_USER_KEY = 'academiapro-user';

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<UserRole | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    // Check for existing user in localStorage
    setIsLoading(true);
    try {
      const storedUserString = localStorage.getItem(LOCAL_STORAGE_USER_KEY);
      if (storedUserString) {
        const storedUser: User = JSON.parse(storedUserString);
        setUser(storedUser);
        setRole(storedUser.role);
      }
    } catch (error) {
      console.error("Failed to load user from localStorage:", error);
      localStorage.removeItem(LOCAL_STORAGE_USER_KEY); // Clear corrupted data
    } finally {
      setIsLoading(false);
    }
  }, []);

  const login = async (email: string, password: string, selectedRole: UserRole) => {
    setIsLoading(true);
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 500));
    try {
      // Mock login: In a real app, validate credentials against a backend.
      // Here, we'll create a mock user based on role for simplicity.
      // You might want to extend this to find a mock user by email/role from a list.
      let loggedInUser: User;
      if (email.toLowerCase() === exampleAdminUser.email.toLowerCase() && selectedRole === 'Admin') {
        loggedInUser = { ...exampleAdminUser, role: selectedRole };
      } else if (email.toLowerCase() === exampleStudentUser.email.toLowerCase() && selectedRole === 'Student') {
         loggedInUser = { ...exampleStudentUser, role: selectedRole };
      } else {
        // Generic login for any other email if not matching predefined ones
        const studentMatch = mockStudents.find(s => s.name.toLowerCase().replace(/\s+/g, '.') + "@example.com" === email.toLowerCase());
        if (studentMatch && selectedRole === 'Student') {
            loggedInUser = {
                id: studentMatch.userId || `user-${studentMatch.id}`,
                name: studentMatch.name,
                email: email,
                role: selectedRole,
                institution: 'Tech University', // Default mock data
                department: 'Computer Science', // Default mock data
                academicYear: '2023-2024', // Default mock data
                semester: '1', // Default mock data
            };
        } else if (selectedRole === 'Admin') {
             loggedInUser = {
                id: `admin-${Date.now()}`,
                name: 'Generic Admin',
                email: email,
                role: selectedRole,
                institution: 'Tech University',
                department: 'Admin Department',
                academicYear: '2023-2024',
                semester: 'N/A',
             };
        } else { // Student role default for other emails
            loggedInUser = {
                id: `student-${Date.now()}`,
                name: 'Generic Student',
                email: email,
                role: selectedRole,
                institution: 'Tech University',
                department: 'General Studies',
                academicYear: '2023-2024',
                semester: '1',
            };
        }
      }

      setUser(loggedInUser);
      setRole(loggedInUser.role);
      localStorage.setItem(LOCAL_STORAGE_USER_KEY, JSON.stringify(loggedInUser));
      router.push('/dashboard');
    } catch (error) {
      console.error("Mock login error:", error);
      setUser(null);
      setRole(null);
      localStorage.removeItem(LOCAL_STORAGE_USER_KEY);
      throw new Error("Login failed. Please check your credentials."); // Generic error for UI
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    setIsLoading(true);
    setUser(null);
    setRole(null);
    localStorage.removeItem(LOCAL_STORAGE_USER_KEY);
    router.push('/login');
    setIsLoading(false);
  };

  const signup = async (userDataWithPassword: Omit<User, 'id'> & { password?: string }) => {
    setIsLoading(true);
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 500));
    try {
      // Mock signup: In a real app, save this to a backend.
      // Here, we just create a user object and store it in localStorage.
      // The password would be hashed and stored securely on a server.
      const { password, ...userData } = userDataWithPassword; // "consume" password

      const newUser: User = {
        id: `user-${Date.now()}`, // Simple unique ID for mock
        ...userData,
      };

      setUser(newUser);
      setRole(newUser.role);
      localStorage.setItem(LOCAL_STORAGE_USER_KEY, JSON.stringify(newUser));
      router.push('/dashboard');
    } catch (error) {
      console.error("Mock signup error:", error);
      setUser(null);
      setRole(null);
      localStorage.removeItem(LOCAL_STORAGE_USER_KEY);
      throw new Error("Signup failed. Please try again."); // Generic error for UI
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
