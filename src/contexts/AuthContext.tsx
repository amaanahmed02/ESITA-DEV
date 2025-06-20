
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

interface AuthContextType {
  user: User | null;
  role: UserRole | null;
  isLoading: boolean;
  login: (email: string, password: string, role: UserRole) => Promise<void>; // Role might be used for UI logic or future DB role check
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
    setIsLoading(true);
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser: FirebaseUser | null) => {
      if (firebaseUser) {
        // For now, we'll assume the role is determined at signup/login and stored.
        // In a real app, role might come from custom claims or a Firestore document.
        // For this example, we'll try to retrieve a role if we previously set one, or default.
        // This is a simplification. A robust solution needs a DB for roles.
        const appUser: User = {
          id: firebaseUser.uid,
          name: firebaseUser.displayName,
          email: firebaseUser.email,
          // Persisting role correctly needs a database. For now, if a user logs in, 
          // we don't know their app-specific role from Firebase Auth alone.
          // We'll keep role from the signup/login flow if it's still in memory for that session,
          // or it will be null if they refresh and onAuthStateChanged picks them up.
          // This means role might be lost on refresh without a DB.
          role: user?.role || 'Student', // Fallback, needs improvement with a DB
        };
        setUser(appUser);
        setRole(appUser.role); // Set role from the mapped appUser
      } else {
        setUser(null);
        setRole(null);
      }
      setIsLoading(false);
    });

    return () => unsubscribe(); // Cleanup subscription on unmount
  }, [user?.role]); // Rerun if user.role changes to try and keep it in appUser

  const login = async (email: string, password: string, selectedRole: UserRole) => {
    setIsLoading(true);
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const firebaseUser = userCredential.user;
      
      const appUser: User = {
        id: firebaseUser.uid,
        name: firebaseUser.displayName,
        email: firebaseUser.email,
        role: selectedRole, // Set role from login form for this session
      };
      setUser(appUser);
      setRole(selectedRole);
      router.push('/dashboard');
    } catch (error: any) {
      console.error("Firebase login error:", error);
      setUser(null);
      setRole(null);
      let errorMessage = "Login failed. Please check your credentials.";
      if (error.code) {
        switch (error.code) {
          case 'auth/user-not-found':
          case 'auth/wrong-password':
          case 'auth/invalid-credential':
            errorMessage = "Invalid email or password.";
            break;
          case 'auth/invalid-email':
            errorMessage = "Invalid email format.";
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
      // Other details (institution, department) would be saved to Firestore here in a real app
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
