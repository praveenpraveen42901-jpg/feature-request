import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, RefreshCw } from 'lucide-react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import { requestService } from '@/services/requestService';
import { STATUS_CONFIG, formatDate, getCategoryLabel } from '@/utils/constants';
import { StatusBadge } from '@/components/common/StatusBadge';
import { EmptyState } from '@/components/common/EmptyState';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';

export default function AdminDashboard() {
  const { data: stats, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['admin-stats'],
    queryFn: () => requestService.getAdminStats(),
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-24 w-full" />
        <div className="grid gap-6 lg:grid-cols-2">
          <Skeleton className="h-64 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <EmptyState
        title="Unable to load administrator overview"
        description={error?.message || 'Failed to fetch dashboard statistics.'}
        action={
          <Button onClick={() => refetch()}>
            <RefreshCw className="h-4 w-4" />
            Retry
          </Button>
        }
      />
    );
  }

  const sc = stats?.statusCounts || {};
  const vc = stats?.visibilityCounts || {};

  const primaryMetrics = [
    { label: 'Total Requests', value: stats.totalRequests },
    { label: 'Registered Users', value: stats.totalUsers },
    { label: 'Pending', value: sc.PENDING || 0 },
    { label: 'Approved', value: sc.APPROVED || 0 },
  ];

  const secondaryMetrics = [
    { label: 'In Progress', value: sc.IN_PROGRESS || 0 },
    { label: 'Completed', value: sc.COMPLETED || 0 },
    { label: 'Rejected', value: sc.REJECTED || 0 },
    { label: 'Hidden', value: vc.HIDDEN || 0 },
  ];

  const statusChartData = Object.entries(STATUS_CONFIG).map(([key, cfg]) => ({
    name: cfg.label,
    count: sc[key] || 0,
    color: cfg.color,
  }));

  const categoryChartData = (stats?.categoryDistribution || []).map((c) => ({
    name: getCategoryLabel(c.category),
    count: c.count,
  }));

  const timeChartData = stats?.requestsOverTime || [];
  const recentSubmissions = stats?.recentSubmissions || [];

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-[28px] font-semibold tracking-tight text-foreground sm:text-[32px]">
            Administrator overview
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Real-time metrics and submission activity across the workspace.
          </p>
        </div>
        <Button asChild>
          <Link to="/admin/requests">
            Manage All Requests
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </div>

      {/* Actionable Pending Triage Callout */}
      {(sc.PENDING || 0) > 0 && (
        <div className="flex flex-col justify-between gap-3 rounded-card border border-border bg-surface px-5 py-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-amber-500" />
            <div>
              <p className="text-sm font-medium text-foreground">
                {sc.PENDING} pending {sc.PENDING === 1 ? 'request' : 'requests'} awaiting review
              </p>
              <p className="text-xs text-muted-foreground">
                Triage incoming submissions to move them into review or update visibility.
              </p>
            </div>
          </div>
          <Button variant="outline" size="sm" asChild>
            <Link to="/admin/requests?status=PENDING">
              Review pending queue
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Button>
        </div>
      )}

      {/* Unified Metric Strips */}
      <div className="overflow-hidden rounded-card border border-border bg-surface divide-y divide-border">
        <div className="grid grid-cols-2 divide-y divide-border sm:grid-cols-4 sm:divide-x sm:divide-y-0">
          {primaryMetrics.map((m) => (
            <div key={m.label} className="px-5 py-4">
              <p className="text-xs font-medium text-muted-foreground">{m.label}</p>
              <p className="mt-1.5 font-display text-[32px] leading-none font-semibold tracking-tight tabular-nums text-foreground">
                {m.value}
              </p>
            </div>
          ))}
        </div>
        <div className="grid grid-cols-2 divide-y divide-border bg-elevated/30 sm:grid-cols-4 sm:divide-x sm:divide-y-0">
          {secondaryMetrics.map((m) => (
            <div key={m.label} className="px-5 py-3.5">
              <p className="text-xs font-medium text-muted-foreground">{m.label}</p>
              <p className="mt-0.5 text-lg font-semibold tracking-tight tabular-nums text-foreground">
                {m.value}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-lg border border-border bg-surface p-5">
          <h2 className="mb-4 text-sm font-semibold text-foreground">
            Status distribution
          </h2>
          {stats.totalRequests === 0 ? (
            <p className="py-16 text-center text-sm text-muted-foreground">
              No submissions yet.
            </p>
          ) : (
            <div className="h-60">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={statusChartData} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 11, fill: '#737373' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 11, fill: '#737373' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#171717',
                      borderColor: '#2B2B2B',
                      borderRadius: '6px',
                      color: '#F5F5F5',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                    {statusChartData.map((entry, idx) => (
                      <Cell key={idx} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="rounded-lg border border-border bg-surface p-5">
          <h2 className="mb-4 text-sm font-semibold text-foreground">
            Submissions over time (30 days)
          </h2>
          {timeChartData.length === 0 ? (
            <p className="py-16 text-center text-sm text-muted-foreground">
              No submission activity in the last 30 days.
            </p>
          ) : (
            <div className="h-60">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={timeChartData} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
                  <XAxis
                    dataKey="date"
                    tick={{ fontSize: 11, fill: '#737373' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 11, fill: '#737373' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#171717',
                      borderColor: '#2B2B2B',
                      borderRadius: '6px',
                      color: '#F5F5F5',
                      fontSize: '12px',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="count"
                    stroke="#3730A3"
                    fill="#3730A3"
                    fillOpacity={0.12}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Category Distribution & Recent Submissions */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-lg border border-border bg-surface p-5">
          <h2 className="mb-4 text-sm font-semibold text-foreground">
            Category distribution
          </h2>
          {categoryChartData.length === 0 ? (
            <p className="py-16 text-center text-sm text-muted-foreground">
              No category data available yet.
            </p>
          ) : (
            <div className="h-60">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={categoryChartData}
                  layout="vertical"
                  margin={{ top: 4, right: 16, left: 20, bottom: 4 }}
                >
                  <XAxis
                    type="number"
                    allowDecimals={false}
                    tick={{ fontSize: 11, fill: '#737373' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={100}
                    tick={{ fontSize: 11, fill: '#737373' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#171717',
                      borderColor: '#2B2B2B',
                      borderRadius: '6px',
                      color: '#F5F5F5',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="count" fill="#3730A3" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="rounded-lg border border-border bg-surface p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-foreground">
              Recent submissions
            </h2>
            <Link
              to="/admin/requests"
              className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground"
            >
              View all
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          {recentSubmissions.length === 0 ? (
            <p className="py-16 text-center text-sm text-muted-foreground">
              No feature requests submitted yet.
            </p>
          ) : (
            <div className="divide-y divide-border">
              {recentSubmissions.map((req) => (
                <Link
                  key={req._id}
                  to={`/admin/requests/${req._id}`}
                  className="flex items-center justify-between gap-3 py-3 transition-colors hover:bg-elevated/40 rounded px-2 -mx-2"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">
                      {req.title}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {req.createdBy?.name || 'User'} · {formatDate(req.createdAt)}
                    </p>
                  </div>
                  <StatusBadge status={req.status} />
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
