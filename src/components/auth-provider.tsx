'use client';

import { createContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { onAuthStateChanged, User as FirebaseAuthUser } from 'firebase/auth';
import type { User } from '@/lib/types';
import { useRouter } from 'next/navigation';
import { useAuth as useFirebaseAuth, useFirestore } from '@/firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';

interface AuthContextType {
  user: User;
  loginAsAdmin: () => void;
  loginAsUser: () => void;
  logout: () => void;
  loading: boolean;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  // We keep these hooks for when the user provides real credentials
  const auth = useFirebaseAuth();
  const firestore = useFirestore();

  useEffect(() => {
    // For now, we'll just stop the loading state as there's no real user to check
    setLoading(false);
  }, []);

  const login = useCallback(async (role: 'admin' | 'user') => {
    // This is a temporary mock login for development purposes.
    const name = role === 'admin' ? 'Administrator' : 'Authorized User';
    const mockUser: User = {
      uid: `mock-${role}-${Date.now()}`,
      name: name,
      role: role,
    };
    setUser(mockUser);
    router.push('/dashboard');
  }, [router]);

  const loginAsAdmin = () => login('admin');
  const loginAsUser = () => login('user');

  const logout = useCallback(() => {
    setUser(null);
    router.push('/');
  }, [router]);
  
  const value = { user, loginAsAdmin, loginAsUser, logout, loading };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <div className="text-primary font-headline text-2xl">Loading OrderFlow...</div>
      </div>
    );
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
