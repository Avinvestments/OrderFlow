'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Utensils } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/hooks/use-auth';

export default function LoginPage() {
  const { user, login } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (user) {
      router.push('/dashboard');
    }
  }, [user, router]);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-8">
      <div className="flex flex-col items-center justify-center text-center">
        <div className="mb-8 flex items-center justify-center">
          <Utensils className="h-16 w-16 text-primary" />
        </div>
        <h1 className="text-5xl font-bold tracking-tight text-foreground mb-4">
          Welcome to OrderFlow
        </h1>
        <p className="text-muted-foreground text-lg max-w-2xl mb-12">
          Your central hub for managing restaurant documents. Access inventory sheets, order forms, and schedules all in one place.
        </p>
        <Card className="w-full max-w-md shadow-xl">
          <CardHeader>
            <CardTitle className="text-2xl">Login</CardTitle>
            <CardDescription>Select your role to proceed to the dashboard.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button
              className="w-full"
              size="lg"
              onClick={() => login('Admin', 'admin')}
            >
              Log In as Administrator
            </Button>
            <Button
              className="w-full"
              size="lg"
              variant="secondary"
              onClick={() => login('User', 'user')}
            >
              Log In as Authorized User
            </Button>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
