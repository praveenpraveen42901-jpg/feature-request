import { Link } from 'react-router-dom';
import { ShieldAlert, ArrowLeft } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';

export default function Unauthorized() {
  const { user } = useAuth();
  const homePath = user?.role === 'ADMIN' ? '/admin' : user ? '/dashboard' : '/';

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-6 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-500/10 text-red-500">
        <ShieldAlert className="h-7 w-7" />
      </div>
      <h1 className="text-2xl font-semibold tracking-tight">Access Denied</h1>
      <p className="mt-2 max-w-md text-sm text-muted-foreground">
        You do not have the required permissions to view this page.
      </p>
      <Button asChild className="mt-6">
        <Link to={homePath}>
          <ArrowLeft className="h-4 w-4" />
          Return to Workspace
        </Link>
      </Button>
    </div>
  );
}
