'use client';

export const dynamic = 'force-dynamic';

import { useState, Suspense } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { Sparkles, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { signUp } from '@/lib/supabase';
import { toast } from 'sonner';

function SignUpForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const isDemo = searchParams.get('demo') === 'true';
  const plan = searchParams.get('plan') || 'FREE';

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    try {
      if (isDemo) {
        const demoEmail = `demo_${Date.now()}@luma.app`;
        const demoPassword = 'demo123456';
        console.log('Creating demo account:', demoEmail);
        const result = await signUp(demoEmail, demoPassword);

        if (result?.user) {
          console.log('Demo account created, user ID:', result.user.id);
          toast.success('Demo account created!');

          await new Promise(resolve => setTimeout(resolve, 1500));

          window.location.href = '/dashboard?demo=true';
        } else {
          throw new Error('No user returned from signup');
        }
      } else {
        console.log('Creating account for:', email);
        const result = await signUp(email, password);

        if (result?.user) {
          console.log('Account created, user ID:', result.user.id);
          toast.success('Account created! Redirecting...');

          await new Promise(resolve => setTimeout(resolve, 1500));

          window.location.href = '/dashboard';
        } else {
          throw new Error('No user returned from signup');
        }
      }
    } catch (error: any) {
      console.error('Signup error:', error);
      toast.error(error.message || 'Failed to create account');
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-8 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to home
        </Link>

        <Card className="p-8 border-glow">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center">
              <Sparkles className="w-6 h-6 text-primary" />
            </div>
            <span className="text-2xl font-bold">Luma</span>
          </div>

          <h1 className="text-2xl font-bold mb-2">
            {isDemo ? 'Try Demo' : 'Create Account'}
          </h1>
          <p className="text-muted-foreground mb-6">
            {isDemo
              ? 'Explore Luma with a pre-loaded demo portfolio'
              : 'Start trading smarter and safer today'}
          </p>

          {isDemo ? (
            <div className="space-y-4">
              <div className="bg-primary/10 border border-primary/20 rounded-lg p-4 space-y-2">
                <p className="text-sm font-medium text-primary">
                  Demo Account Includes:
                </p>
                <ul className="text-sm space-y-1 text-muted-foreground">
                  <li>• Mock portfolio with BTC, ETH, SOL</li>
                  <li>• Safety Scores and risk analysis</li>
                  <li>• AI assistant (limited)</li>
                  <li>• Educational lessons</li>
                </ul>
              </div>

              <Button
                onClick={handleSubmit}
                disabled={loading}
                className="w-full glow-teal"
                size="lg"
              >
                {loading ? 'Creating Demo...' : 'Start Demo'}
              </Button>

              <p className="text-xs text-center text-muted-foreground">
                No credit card required. Upgrade anytime.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="Min. 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={6}
                />
              </div>

              <Button
                type="submit"
                disabled={loading}
                className="w-full glow-teal"
                size="lg"
              >
                {loading ? 'Creating Account...' : 'Create Account'}
              </Button>

              <p className="text-xs text-center text-muted-foreground">
                By creating an account, you agree to our Terms of Service and
                Privacy Policy
              </p>
            </form>
          )}

          <div className="mt-6 text-center">
            <p className="text-sm text-muted-foreground">
              Already have an account?{' '}
              <Link
                href="/auth/signin"
                className="text-primary hover:underline font-medium"
              >
                Sign in
              </Link>
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
}

export default function SignUpPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      }
    >
      <SignUpForm />
    </Suspense>
  );
}
