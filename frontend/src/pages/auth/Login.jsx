import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/context/AuthContext';
import { loginSchema } from '@/schemas/authSchemas';
import { Logo } from '@/components/common/Logo';
import { ThemeToggle } from '@/components/common/ThemeToggle';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function Login() {
  const { login, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  if (isAuthenticated && user) {
    return <Navigate to={user.role === 'ADMIN' ? '/admin' : '/dashboard'} replace />;
  }

  const onSubmit = async (values) => {
    setServerError('');
    try {
      const loggedInUser = await login(values);
      toast.success(`Signed in as ${loggedInUser.name}`);
      navigate(loggedInUser.role === 'ADMIN' ? '/admin' : '/dashboard', {
        replace: true,
      });
    } catch (err) {
      setServerError(err.message || 'Invalid email or password');
    }
  };

  return (
    <div className="grid min-h-screen bg-background lg:grid-cols-2">
      {/* Editorial Left Panel */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-[#1E1B4B] p-12 text-white lg:flex">
        <Logo to="/" light />

        <div className="relative z-10 max-w-md space-y-4">
          <p className="font-mono text-xs uppercase tracking-widest text-indigo-200/80">
            FeatureFlow Workspace
          </p>
          <h2 className="font-display text-3xl font-semibold tracking-tight text-white">
            Structured feedback governance for product teams.
          </h2>
          <p className="text-sm leading-relaxed text-indigo-100/80">
            Submit requests with automatic duplicate detection, review lifecycle
            transitions, and full auditability.
          </p>
        </div>

        <p className="relative z-10 text-xs text-indigo-200/70">
          Enterprise Feature Request Management
        </p>

        {/* Subtle Geometric Composition */}
        <svg
          aria-hidden="true"
          viewBox="0 0 400 400"
          className="pointer-events-none absolute -right-16 -bottom-16 h-[380px] w-[380px] opacity-15"
        >
          <rect x="40" y="40" width="320" height="320" rx="24" stroke="white" strokeWidth="1" fill="none" />
          <rect x="90" y="90" width="220" height="220" rx="16" stroke="white" strokeWidth="1" fill="none" />
          <line x1="40" y1="200" x2="360" y2="200" stroke="white" strokeWidth="1" />
          <line x1="200" y1="40" x2="200" y2="360" stroke="white" strokeWidth="1" />
        </svg>
      </div>

      {/* Focused Right Form */}
      <div className="flex flex-col">
        <header className="flex h-14 items-center justify-between px-6 lg:justify-end">
          <div className="lg:hidden">
            <Logo to="/" />
          </div>
          <ThemeToggle />
        </header>

        <main className="flex flex-1 items-center justify-center px-6 py-12">
          <div className="w-full max-w-[390px] space-y-6">
            <div>
              <h1 className="font-display text-2xl font-semibold tracking-tight text-foreground">
                Sign in
              </h1>
              <p className="mt-1.5 text-sm text-muted-foreground">
                Enter your credentials to access your FeatureFlow workspace.
              </p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
              {serverError && (
                <div
                  role="alert"
                  className="rounded-md border border-red-500/30 bg-red-500/5 px-3 py-2.5 text-xs text-red-600 dark:text-red-400"
                >
                  {serverError}
                </div>
              )}

              <div className="space-y-1.5">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="name@company.com"
                  {...register('email')}
                />
                {errors.email && (
                  <p className="text-xs text-red-600 dark:text-red-400">
                    {errors.email.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    className="pr-10"
                    {...register('password')}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-muted-foreground hover:text-foreground"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
                {errors.password && (
                  <p className="text-xs text-red-600 dark:text-red-400">
                    {errors.password.message}
                  </p>
                )}
              </div>

              <Button type="submit" className="h-10 w-full" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Signing in...
                  </>
                ) : (
                  'Sign in'
                )}
              </Button>
            </form>

            <p className="text-center text-xs text-muted-foreground">
              Don&apos;t have an account?{' '}
              <Link to="/register" className="font-medium text-brand hover:underline">
                Create an account
              </Link>
            </p>
          </div>
        </main>
      </div>
    </div>
  );
}
