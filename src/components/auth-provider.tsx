'use client';

import { createContext, useState, useEffect, useCallback, ReactNode } from 'react';
import {
  onAuthStateChanged,
  User as FirebaseAuthUser,
  signInAnonymously,
} from 'firebase/auth';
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

export const AuthContext = createContext<AuthContextType | undefined>(
  undefined
);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const auth = useFirebaseAuth();
  const firestore = useFirestore();

  useEffect(() => {
    if (!auth) {
      setLoading(false);
      return;
    }
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const userRef = doc(firestore, 'users', firebaseUser.uid);
        const userSnap = await getDoc(userRef);
        if (userSnap.exists()) {
          setUser(userSnap.data() as User);
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [auth, firestore]);

  const login = useCallback(
    async (role: 'admin' | 'user') => {
      if (!auth || !firestore) return;
      try {
        const { user: firebaseUser } = await signInAnonymously(auth);
        const userRef = doc(firestore, 'users', firebaseUser.uid);
        const name = role === 'admin' ? 'Administrator' : 'Authorized User';
        await setDoc(userRef, { name, role });
        
        const userDoc = await getDoc(userRef);
        if (userDoc.exists()) {
          setUser(userDoc.data() as User);
          router.push('/dashboard');
        }

      } catch (error) {
        console.error('Login failed:', error);
      }
    },
    [auth, firestore, router]
  );

  const loginAsAdmin = () => login('admin');
  const loginAsUser = () => login('user');

  const logout = useCallback(async () => {
    if (auth) {
      await auth.signOut();
    }
    setUser(null);
    router.push('/');
  }, [auth, router]);

  const value = { user, loginAsAdmin, loginAsUser, logout, loading };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <div className="text-primary font-headline text-2xl">
          Loading OrderFlow...
        </div>
      </div>
    );
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
