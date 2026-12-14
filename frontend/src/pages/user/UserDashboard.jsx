import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, Plus, RefreshCw } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { requestService } from '@/services/requestService';
import { STATUS_CONFIG, formatDate, getCategoryLabel } from '@/utils/constants';
import { StatusBadge } from '@/components/common/StatusBadge';
import { PriorityBadge } from '@/components/common/PriorityBadge';
import { EmptyState } from '@/components/common/EmptyState';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';

export default function UserDashboard() {
  const { user } = useAuth();

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['my-requests-dashboard'],
    queryFn: () =>
      requestService.getMyRequests({ limit: 5, sortBy: 'createdAt', sortOrder: 'desc' }),
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (isError) {
    return (
      <EmptyState
        title="Unable to load dashboard"
        description={error?.message || 'Failed to fetch your feature requests.'}
        action={
          <Button onClick={() => refetch()}>
            <RefreshCw className="h-4 w-4" />
            Retry
          </Button>
        }
      />
    );
  }

  const summary = data?.summary || {
    total: 0,
    PENDING: 0,
    UNDER_REVIEW: 0,
    APPROVED: 0,
    REJECTED: 0,
    IN_PROGRESS: 0,
    COMPLETED: 0,
  };
  const recentRequests = data?.requests || [];

  const metrics = [
    { label: 'Total', value: summary.total },
    { label: 'Pending', value: summary.PENDING },
    { label: 'Approved', value: summary.APPROVED },
    { label: 'Rejected', value: summary.REJECTED },
    { label: 'Completed', value: summary.COMPLETED },
  ];

  const activeStatuses = Object.entries(STATUS_CONFIG)
    .map(([key, cfg]) => ({
      key,
      label: cfg.label,
      dotClass: cfg.dotClass,
      count: summary[key] || 0,
    }))
    .filter((s) => s.count > 0);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-[28px] font-semibold tracking-tight text-foreground sm:text-[32px]">
            Welcome back, {user?.name?.split(' ')[0]}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Overview of your submitted feature requests and current progress.
          </p>
        </div>
        <Button asChild>
          <Link to="/requests/new">
            <Plus className="h-4 w-4" />
            Submit Request
          </Link>
        </Button>
      </div>

      {/* Unified Metric Strip */}
      <div className="grid grid-cols-2 divide-y divide-border overflow-hidden rounded-card border border-border bg-surface sm:grid-cols-5 sm:divide-x sm:divide-y-0">
        {metrics.map((m) => (
          <div key={m.label} className="px-5 py-4">
            <p className="text-xs font-medium text-muted-foreground">{m.label}</p>
            <p className="mt-1.5 font-display text-[32px] leading-none font-semibold tracking-tight tabular-nums text-foreground">
              {m.value}
            </p>
          </div>
        ))}
      </div>

      {summary.total === 0 ? (
        <EmptyState
          title="No feature requests yet"
          description="Submit your first feature request to start tracking product updates."
          action={
            <Button asChild>
              <Link to="/requests/new">
                <Plus className="h-4 w-4" />
                Submit Your First Request
              </Link>
            </Button>
          }
        />
      ) : (
        <div className="grid gap-8 lg:grid-cols-3">
          {/* Recent Requests */}
          <div className="lg:col-span-2">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-foreground">
                Recent requests
              </h2>
              <Link
                to="/requests"
                className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground"
              >
                View all
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="overflow-hidden rounded-lg border border-border bg-surface divide-y divide-border">
              {recentRequests.map((req) => (
                <Link
                  key={req._id}
                  to={`/requests/${req._id}`}
                  className="flex flex-col justify-between gap-2 px-4 py-3.5 transition-colors hover:bg-elevated/50 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[11px] text-muted-foreground">
                        FR-{req._id.slice(-6).toUpperCase()}
                      </span>
                      <p className="truncate text-sm font-medium text-foreground">
                        {req.title}
                      </p>
                    </div>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {getCategoryLabel(req.category)} · {formatDate(req.createdAt)}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-4">
                    <PriorityBadge priority={req.priority} />
                    <StatusBadge status={req.status} />
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* Restrained Status Breakdown */}
          <div>
            <h2 className="mb-3 text-sm font-semibold text-foreground">
              Status breakdown
            </h2>
            <div className="rounded-lg border border-border bg-surface divide-y divide-border">
              {activeStatuses.map((item) => (
                <div
                  key={item.key}
                  className="flex items-center justify-between px-4 py-3 text-sm"
                >
                  <span className="inline-flex items-center gap-2 text-foreground">
                    <span className={`h-2 w-2 rounded-full ${item.dotClass}`} />
                    {item.label}
                  </span>
                  <span className="font-mono text-xs tabular-nums text-muted-foreground">
                    {item.count}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
