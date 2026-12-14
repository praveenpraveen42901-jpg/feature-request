import { Mail, Shield, Calendar } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { formatDate } from '@/utils/constants';
import { ThemeSelector } from '@/components/common/ThemeToggle';

export default function Profile() {
  const { user } = useAuth();

  if (!user) return null;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-[28px] font-semibold tracking-tight text-foreground">
          Account
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Your profile details, assigned role, and appearance preferences.
        </p>
      </div>

      <div className="rounded-card border border-border bg-surface p-6">
        <div className="flex items-center justify-between gap-4 border-b border-border pb-5">
          <div>
            <h2 className="text-base font-semibold text-foreground">{user.name}</h2>
            <p className="mt-0.5 text-sm text-muted-foreground">{user.email}</p>
          </div>
          <span className="rounded-md border border-border bg-secondary px-2.5 py-1 font-mono text-xs font-medium text-foreground">
            {user.role}
          </span>
        </div>

        <dl className="divide-y divide-border text-sm">
          <div className="flex items-center justify-between py-3.5">
            <dt className="flex items-center gap-2.5 text-muted-foreground">
              <Mail className="h-4 w-4" />
              Email
            </dt>
            <dd className="font-medium text-foreground">{user.email}</dd>
          </div>
          <div className="flex items-center justify-between py-3.5">
            <dt className="flex items-center gap-2.5 text-muted-foreground">
              <Shield className="h-4 w-4" />
              Role
            </dt>
            <dd className="font-mono text-xs font-medium text-foreground">{user.role}</dd>
          </div>
          <div className="flex items-center justify-between py-3.5">
            <dt className="flex items-center gap-2.5 text-muted-foreground">
              <Calendar className="h-4 w-4" />
              Member since
            </dt>
            <dd className="font-mono text-xs font-medium text-foreground">
              {formatDate(user.createdAt)}
            </dd>
          </div>
        </dl>
      </div>

      <div className="rounded-card border border-border bg-surface p-6">
        <div className="mb-4">
          <h2 className="text-sm font-semibold text-foreground">Appearance</h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Choose how FeatureFlow looks on this device.
          </p>
        </div>
        <div className="max-w-xs">
          <ThemeSelector />
        </div>
      </div>
    </div>
  );
}
