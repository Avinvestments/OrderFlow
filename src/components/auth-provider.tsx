'use client';

import { createContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { onAuthStateChanged, signInAnonymously, User as FirebaseAuthUser } from 'firebase/auth';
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
  const auth = useFirebaseAuth();
  const firestore = useFirestore();

  const handleUser = useCallback(async (firebaseUser: FirebaseAuthUser | null) => {
    if (firebaseUser && firestore) {
      const userRef = doc(firestore, 'users', firebaseUser.uid);
      const userSnap = await getDoc(userRef);
      if (userSnap.exists()) {
        const userData = userSnap.data() as Omit<User, 'uid'>;
        setUser({ uid: firebaseUser.uid, ...userData });
      } else {
        // This is a new anonymous user, default to 'user' role
        const newUser: User = { uid: firebaseUser.uid, name: 'Anonymous User', role: 'user' };
        await setDoc(userRef, { name: newUser.name, role: newUser.role });
        setUser(newUser);
      }
    } else {
      setUser(null);
    }
    setLoading(false);
  }, [firestore]);


  useEffect(() => {
    if (!auth) return;
    const unsubscribe = onAuthStateChanged(auth, handleUser);
    return () => unsubscribe();
  }, [auth, handleUser]);

  const login = useCallback(async (role: 'admin' | 'user') => {
    if (!auth || !firestore) return;
    try {
      const { user: firebaseUser } = await signInAnonymously(auth);
      const userRef = doc(firestore, 'users', firebaseUser.uid);
      const name = role === 'admin' ? 'Administrator' : 'Authorized User';
      await setDoc(userRef, { name, role });
      setUser({ uid: firebaseUser.uid, name, role });
      router.push('/dashboard');
    } catch (error) {
      console.error("Anonymous sign-in failed", error);
    }
  }, [auth, firestore, router]);

  const loginAsAdmin = () => login('admin');
  const loginAsUser = () => login('user');

  const logout = useCallback(async () => {
    if (!auth) return;
    await auth.signOut();
    setUser(null);
    router.push('/');
  }, [auth, router]);
  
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
