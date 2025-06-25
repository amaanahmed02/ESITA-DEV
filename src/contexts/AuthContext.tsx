
"use client";

import type { User, UserRole } from '@/types';
import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { auth } from '@/lib/firebase'; // Import Firebase auth instance
import { 
  onAuthStateChanged, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut,
  updateProfile,
  type User as FirebaseUser 
} from 'firebase/auth';
import { addMockStudent } from '@/data/mock';

interface AuthContextType {
  user: User | null;
  role: UserRole | null;
  isLoading: boolean;
  login: (email: string, password: string, role: UserRole) => Promise<void>;
  logout: () => Promise<void>;
  signup: (userData: Omit<User, 'id' | 'email' | 'name'> & { name: string; email: string; password?: string }) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<UserRole | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser: FirebaseUser | null) => {
      setIsLoading(true);
      if (firebaseUser) {
        // On auth state change (e.g., page refresh), try to get full user profile from localStorage
        const storedUserJson = localStorage.getItem('user-profile');
        let appUser: User | null = null;
        if (storedUserJson) {
          try {
            const storedUser = JSON.parse(storedUserJson);
            // Make sure the stored user matches the authenticated Firebase user
            if (storedUser.id === firebaseUser.uid) {
              appUser = storedUser;
            }
          } catch(e) {
            console.error("Failed to parse user profile from localStorage", e);
            localStorage.removeItem('user-profile');
          }
        }

        // If no stored user, create a minimal one from firebaseUser
        if (!appUser) {
          appUser = {
            id: firebaseUser.uid,
            name: firebaseUser.displayName || firebaseUser.email, // Fallback to email for name
            email: firebaseUser.email,
            role: 'Student', // Fallback role, as we don't have this info
          };
        }
        
        setUser(appUser);
        setRole(appUser.role);
      } else {
        localStorage.removeItem('user-profile');
        setUser(null);
        setRole(null);
      }
      setIsLoading(false);
    });

    return () => unsubscribe(); // Cleanup subscription on unmount
  }, []); // Run only once on mount

  const login = async (email: string, password: string, selectedRole: UserRole) => {
    setIsLoading(true);
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const firebaseUser = userCredential.user;
      
      const appUser: User = {
        id: firebaseUser.uid,
        name: firebaseUser.displayName || firebaseUser.email,
        email: firebaseUser.email,
        role: selectedRole,
        // Other details like institution, department will be missing on login,
        // they are only collected on signup. This is expected.
        // The UI should handle their absence gracefully.
      };

      // If logging in as a student, ensure a mock record exists.
      if (appUser.role === 'Student') {
        addMockStudent(appUser);
      }
      
      localStorage.setItem('user-profile', JSON.stringify(appUser)); // Store user profile
      setUser(appUser);
      setRole(selectedRole);
      router.push('/dashboard');
    } catch (error: any) {
      console.error("Firebase login error:", error);
      setUser(null);
      setRole(null);
      let errorMessage = "An unexpected login error occurred.";
      if (error.code) {
        switch (error.code) {
          case 'auth/user-not-found':
          case 'auth/wrong-password':
          case 'auth/invalid-credential':
            errorMessage = "Invalid email or password. If you are a new user, please sign up.";
            break;
          case 'auth/invalid-email':
            errorMessage = "The email address is not in a valid format.";
            break;
          default:
            errorMessage = `Login error: ${error.message}`;
        }
      }
      throw new Error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    setIsLoading(true);
    try {
      await signOut(auth);
      localStorage.removeItem('user-profile'); // Clear stored profile on logout
      setUser(null);
      setRole(null);
      router.push('/login');
    } catch (error) {
      console.error("Firebase logout error:", error);
      // Handle logout error if needed
    } finally {
      setIsLoading(false);
    }
  };

  const signup = async (userData: Omit<User, 'id' | 'email' | 'name'> & { name: string; email: string; password?: string }) => {
    setIsLoading(true);
    if (!userData.password) {
      setIsLoading(false);
      throw new Error("Password is required for signup.");
    }
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, userData.email, userData.password);
      const firebaseUser = userCredential.user;

      // Update Firebase user's display name
      if (userData.name) {
        await updateProfile(firebaseUser, { displayName: userData.name });
      }
      
      // Create app-specific user object
      const appUser: User = {
        id: firebaseUser.uid,
        name: userData.name || firebaseUser.displayName, // Use provided name or Firebase's
        email: firebaseUser.email,
        role: userData.role,
        institution: userData.institution,
        department: userData.department,
        academicYear: userData.academicYear,
        semester: userData.semester,
      };
      
      // If the new user is a student, add them to our mock data so they can be found on other pages.
      if (appUser.role === 'Student') {
        addMockStudent(appUser);
      }
      
      localStorage.setItem('user-profile', JSON.stringify(appUser)); // Store full user profile
      setUser(appUser);
      setRole(appUser.role);
      router.push('/dashboard');
    } catch (error: any) {
      console.error("Firebase signup error:", error);
      setUser(null);
      setRole(null);
      let errorMessage = "Signup failed. Please try again.";
      if (error.code) {
        switch (error.code) {
          case 'auth/email-already-in-use':
            errorMessage = "This email address is already in use.";
            break;
          case 'auth/invalid-email':
            errorMessage = "Invalid email format.";
            break;
          case 'auth/weak-password':
            errorMessage = "Password is too weak. It should be at least 6 characters.";
            break;
          default:
            errorMessage = `Signup error: ${error.message}`;
        }
      }
      throw new Error(errorMessage);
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
