'use client';
import { FirebaseProvider } from './provider';

/**
 * @deprecated FirebaseClientProvider is deprecated and will be removed in a future version. Use FirebaseProvider instead.
 */
export const FirebaseClientProvider = ({ children }: { children: React.ReactNode }) => {
  return <FirebaseProvider>{children}</FirebaseProvider>;
};
