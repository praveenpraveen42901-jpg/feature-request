import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  RefreshCw,
  Search,
} from 'lucide-react';
import { requestService } from '@/services/requestService';
import { useDebounce } from '@/hooks/useDebounce';
import {
  CATEGORIES,
  PRIORITIES,
  STATUS_CONFIG,
  formatDate,
  getCategoryLabel,
} from '@/utils/constants';
import { StatusBadge } from '@/components/common/StatusBadge';
import { PriorityBadge } from '@/components/common/PriorityBadge';
import { EmptyState } from '@/components/common/EmptyState';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';

export default function MyRequests() {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [priority, setPriority] = useState('');
  const [category, setCategory] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');
  const [page, setPage] = useState(1);

  const debouncedSearch = useDebounce(search, 350);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: [
      'my-requests',
      { search: debouncedSearch, status, priority, category, sortBy, sortOrder, page },
    ],
    queryFn: () =>
      requestService.getMyRequests({
        search: debouncedSearch || undefined,
        status: status || undefined,
        priority: priority || undefined,
        category: category || undefined,
        sortBy,
        sortOrder,
        page,
        limit: 10,
      }),
  });

  const requests = data?.requests || [];
  const pagination = data?.pagination || { page: 1, totalPages: 1, total: 0 };

  const resetFilters = () => {
    setSearch('');
    setStatus('');
    setPriority('');
    setCategory('');
    setPage(1);
  };

  const hasFilters = Boolean(search || status || priority || category);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-[26px] font-semibold tracking-tight text-foreground">
            My requests
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Search, filter, and track your submitted feature requests.
          </p>
        </div>
        <Button asChild>
          <Link to="/requests/new">
            <Plus className="h-4 w-4" />
            New Request
          </Link>
        </Button>
      </div>

      {/* Compact Filter Bar */}
      <div className="space-y-3 rounded-lg border border-border bg-surface p-3.5">
        <div className="grid gap-2.5 md:grid-cols-5">
          <div className="relative md:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search title or description..."
              className="pl-9"
              aria-label="Search requests"
            />
          </div>

          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by status"
            className="h-10 rounded-md border border-border bg-surface px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <option value="">All statuses</option>
            {Object.entries(STATUS_CONFIG).map(([key, cfg]) => (
              <option key={key} value={key}>
                {cfg.label}
              </option>
            ))}
          </select>

          <select
            value={priority}
            onChange={(e) => {
              setPriority(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by priority"
            className="h-10 rounded-md border border-border bg-surface px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <option value="">All priorities</option>
            {PRIORITIES.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label}
              </option>
            ))}
          </select>

          <select
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by category"
            className="h-10 rounded-md border border-border bg-surface px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <option value="">All categories</option>
            {CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-2.5 text-xs text-muted-foreground">
          <span className="tabular-nums">{pagination.total} request(s)</span>
          <div className="flex items-center gap-2">
            <select
              value={`${sortBy}:${sortOrder}`}
              onChange={(e) => {
                const [field, order] = e.target.value.split(':');
                setSortBy(field);
                setSortOrder(order);
              }}
              aria-label="Sort requests"
              className="h-8 rounded-md border border-border bg-surface px-2.5 text-xs text-foreground"
            >
              <option value="createdAt:desc">Newest first</option>
              <option value="createdAt:asc">Oldest first</option>
              <option value="updatedAt:desc">Recently updated</option>
              <option value="title:asc">Title (A–Z)</option>
            </select>
            {hasFilters && (
              <Button variant="ghost" size="sm" onClick={resetFilters}>
                Clear
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Table / Responsive List */}
      {isLoading ? (
        <div className="space-y-2 rounded-lg border border-border bg-surface p-4">
          {[...Array(5)].map((_, i) => (
            <Skeleton key={i} className="h-12 w-full" />
          ))}
        </div>
      ) : isError ? (
        <EmptyState
          title="Failed to load requests"
          description={error?.message}
          action={
            <Button onClick={() => refetch()}>
              <RefreshCw className="h-4 w-4" />
              Retry
            </Button>
          }
        />
      ) : requests.length === 0 ? (
        <EmptyState
          title="No matching feature requests"
          description={
            hasFilters
              ? 'Try adjusting your search or filter criteria.'
              : 'You have not submitted any feature requests yet.'
          }
          action={
            hasFilters ? (
              <Button variant="outline" onClick={resetFilters}>
                Reset Filters
              </Button>
            ) : (
              <Button asChild>
                <Link to="/requests/new">Submit Request</Link>
              </Button>
            )
          }
        />
      ) : (
        <div className="overflow-hidden rounded-lg border border-border bg-surface">
          {/* Desktop Table */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full text-left text-[13px]">
              <thead className="border-b border-border bg-elevated/60 text-xs text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-medium">ID</th>
                  <th className="px-4 py-3 font-medium">Title</th>
                  <th className="px-4 py-3 font-medium">Category</th>
                  <th className="px-4 py-3 font-medium">Priority</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Submitted</th>
                  <th className="px-4 py-3 text-right font-medium">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {requests.map((req) => (
                  <tr
                    key={req._id}
                    className="h-[52px] transition-colors hover:bg-elevated/40"
                  >
                    <td className="whitespace-nowrap px-4 font-mono text-xs text-muted-foreground">
                      FR-{req._id.slice(-6).toUpperCase()}
                    </td>
                    <td className="max-w-xs px-4 font-medium text-foreground">
                      <Link
                        to={`/requests/${req._id}`}
                        className="line-clamp-1 hover:text-accent hover:underline"
                      >
                        {req.title}
                      </Link>
                    </td>
                    <td className="px-4 text-muted-foreground">
                      {getCategoryLabel(req.category)}
                    </td>
                    <td className="px-4">
                      <PriorityBadge priority={req.priority} />
                    </td>
                    <td className="px-4">
                      <StatusBadge status={req.status} />
                    </td>
                    <td className="whitespace-nowrap px-4 font-mono text-xs text-muted-foreground">
                      {formatDate(req.createdAt)}
                    </td>
                    <td className="px-4 text-right">
                      <Link
                        to={`/requests/${req._id}`}
                        className="text-xs font-medium text-muted-foreground hover:text-foreground"
                      >
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Card Fallback */}
          <div className="divide-y divide-border md:hidden">
            {requests.map((req) => (
              <Link
                key={req._id}
                to={`/requests/${req._id}`}
                className="block p-4 transition-colors hover:bg-elevated/40"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] text-muted-foreground">
                    FR-{req._id.slice(-6).toUpperCase()}
                  </span>
                  <StatusBadge status={req.status} />
                </div>
                <p className="mt-1.5 text-sm font-medium text-foreground">
                  {req.title}
                </p>
                <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
                  <span>{getCategoryLabel(req.category)}</span>
                  <div className="flex items-center gap-3">
                    <PriorityBadge priority={req.priority} />
                    <span className="font-mono">{formatDate(req.createdAt)}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-border px-4 py-3">
              <span className="text-xs text-muted-foreground tabular-nums">
                Page {pagination.page} of {pagination.totalPages}
              </span>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                >
                  <ChevronLeft className="h-4 w-4" />
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= pagination.totalPages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
