import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Eye, EyeOff, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/context/AuthContext';
import { requestService } from '@/services/requestService';
import {
  ALLOWED_STATUS_TRANSITIONS,
  STATUS_CONFIG,
  formatDateTime,
  getCategoryLabel,
} from '@/utils/constants';
import { StatusBadge } from '@/components/common/StatusBadge';
import { PriorityBadge } from '@/components/common/PriorityBadge';
import { EmptyState } from '@/components/common/EmptyState';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

export default function RequestDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const isAdmin = user?.role === 'ADMIN';

  const [statusDialog, setStatusDialog] = useState({ open: false, nextStatus: '', remarks: '' });
  const [visibilityDialog, setVisibilityDialog] = useState(false);
  const [remarksDialog, setRemarksDialog] = useState({ open: false, remarks: '' });

  const { data: request, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['request-details', id, isAdmin],
    queryFn: () =>
      isAdmin ? requestService.getAdminRequestById(id) : requestService.getRequestById(id),
  });

  const invalidateAll = () => {
    queryClient.invalidateQueries({ queryKey: ['request-details', id] });
    queryClient.invalidateQueries({ queryKey: ['admin-requests'] });
    queryClient.invalidateQueries({ queryKey: ['admin-stats'] });
    queryClient.invalidateQueries({ queryKey: ['my-requests'] });
  };

  const statusMutation = useMutation({
    mutationFn: ({ status, remarks }) =>
      requestService.updateStatus(id, { status, remarks: remarks || undefined }),
    onSuccess: () => {
      toast.success('Request status updated');
      setStatusDialog({ open: false, nextStatus: '', remarks: '' });
      invalidateAll();
    },
    onError: (err) => toast.error(err.message || 'Failed to update status'),
  });

  const visibilityMutation = useMutation({
    mutationFn: (visibility) => requestService.updateVisibility(id, { visibility }),
    onSuccess: () => {
      toast.success('Request visibility updated');
      setVisibilityDialog(false);
      invalidateAll();
    },
    onError: (err) => toast.error(err.message || 'Failed to update visibility'),
  });

  const remarksMutation = useMutation({
    mutationFn: (remarks) => requestService.updateRemarks(id, { remarks }),
    onSuccess: () => {
      toast.success('Administrator remarks saved');
      setRemarksDialog({ open: false, remarks: '' });
      invalidateAll();
    },
    onError: (err) => toast.error(err.message || 'Failed to save remarks'),
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-40" />
        <div className="grid gap-6 lg:grid-cols-3">
          <Skeleton className="h-72 lg:col-span-2" />
          <Skeleton className="h-72" />
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <EmptyState
        title={error?.status === 403 ? 'Access Denied' : 'Unable to load request'}
        description={error?.message || 'Could not retrieve feature request details.'}
        action={
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => navigate(-1)}>
              Go Back
            </Button>
            {error?.status !== 403 && error?.status !== 404 && (
              <Button onClick={() => refetch()}>
                <RefreshCw className="h-4 w-4" />
                Retry
              </Button>
            )}
          </div>
        }
      />
    );
  }

  const allowedNext = ALLOWED_STATUS_TRANSITIONS[request.status] || [];
  const nextVisibility = request.visibility === 'VISIBLE' ? 'HIDDEN' : 'VISIBLE';
  const shortId = `FR-${request._id.slice(-6).toUpperCase()}`;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <Button variant="ghost" size="sm" onClick={() => navigate(-1)}>
          <ArrowLeft className="h-4 w-4" />
          Back
        </Button>
        <span className="font-mono text-xs text-muted-foreground">
          {shortId}
        </span>
      </div>

      {/* Two-Column Issue-Detail Layout */}
      <div className="grid gap-8 lg:grid-cols-3">
        {/* Main Column */}
        <div className="space-y-8 lg:col-span-2">
          <div className="rounded-lg border border-border bg-surface p-6">
            <h1 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
              {request.title}
            </h1>
            <div className="mt-5 border-t border-border pt-5">
              <h2 className="mb-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Description
              </h2>
              <p className="whitespace-pre-wrap text-sm leading-relaxed text-foreground">
                {request.description}
              </p>
            </div>

            {/* Administrator Remarks */}
            <div className="mt-6 border-t border-border pt-5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Administrator remarks
                </h2>
                {isAdmin && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() =>
                      setRemarksDialog({ open: true, remarks: request.adminRemarks || '' })
                    }
                  >
                    Edit remarks
                  </Button>
                )}
              </div>
              <p className="mt-2 text-sm text-foreground">
                {request.adminRemarks ? (
                  request.adminRemarks
                ) : (
                  <span className="text-muted-foreground">
                    No administrator remarks recorded.
                  </span>
                )}
              </p>
            </div>
          </div>

          {/* Activity / Status History */}
          <div className="rounded-lg border border-border bg-surface p-6">
            <h2 className="mb-4 text-sm font-semibold text-foreground">
              Activity history
            </h2>
            <ol className="relative space-y-5 border-l border-border pl-5">
              {(request.statusHistory || []).map((entry, idx) => (
                <li key={idx} className="relative">
                  <span className="absolute -left-[25px] top-1.5 h-2 w-2 rounded-full bg-foreground" />
                  <div className="flex flex-wrap items-center gap-2">
                    {entry.fromStatus ? (
                      <>
                        <StatusBadge status={entry.fromStatus} />
                        <span className="text-xs text-muted-foreground">→</span>
                      </>
                    ) : null}
                    <StatusBadge status={entry.toStatus} />
                    <span className="font-mono text-xs text-muted-foreground">
                      {formatDateTime(entry.changedAt)}
                    </span>
                  </div>
                  {entry.remarks && (
                    <p className="mt-1 text-sm text-muted-foreground">
                      {entry.remarks}
                    </p>
                  )}
                  {entry.changedBy?.name && (
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {entry.changedBy.name} · {entry.changedBy.role}
                    </p>
                  )}
                </li>
              ))}
            </ol>
          </div>
        </div>

        {/* Secondary Metadata & Admin Controls Column */}
        <div className="space-y-6">
          <div className="rounded-lg border border-border bg-surface p-5">
            <h2 className="mb-4 text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Metadata
            </h2>
            <dl className="divide-y divide-border text-sm">
              <div className="flex items-center justify-between py-2.5">
                <dt className="text-muted-foreground">Status</dt>
                <dd><StatusBadge status={request.status} /></dd>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <dt className="text-muted-foreground">Priority</dt>
                <dd><PriorityBadge priority={request.priority} /></dd>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <dt className="text-muted-foreground">Category</dt>
                <dd className="font-medium text-foreground">
                  {getCategoryLabel(request.category)}
                </dd>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <dt className="text-muted-foreground">Submitter</dt>
                <dd className="text-right">
                  <p className="font-medium text-foreground">
                    {request.createdBy?.name || 'User'}
                  </p>
                  {isAdmin && request.createdBy?.email && (
                    <p className="text-xs text-muted-foreground">
                      {request.createdBy.email}
                    </p>
                  )}
                </dd>
              </div>
              {isAdmin && (
                <div className="flex items-center justify-between py-2.5">
                  <dt className="text-muted-foreground">Visibility</dt>
                  <dd className="font-mono text-xs text-foreground">
                    {request.visibility}
                  </dd>
                </div>
              )}
              <div className="flex items-center justify-between py-2.5">
                <dt className="text-muted-foreground">Created</dt>
                <dd className="font-mono text-xs text-foreground">
                  {formatDateTime(request.createdAt)}
                </dd>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <dt className="text-muted-foreground">Updated</dt>
                <dd className="font-mono text-xs text-foreground">
                  {formatDateTime(request.updatedAt)}
                </dd>
              </div>
            </dl>
          </div>

          {isAdmin && (
            <div className="rounded-lg border border-border bg-surface p-5 space-y-3">
              <h2 className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Administrator actions
              </h2>
              <div className="flex flex-col gap-2">
                {allowedNext.map((nextStatus) => (
                  <Button
                    key={nextStatus}
                    size="sm"
                    variant={nextStatus === 'REJECTED' ? 'destructive' : 'default'}
                    className="w-full justify-start"
                    onClick={() =>
                      setStatusDialog({ open: true, nextStatus, remarks: '' })
                    }
                  >
                    Move to {STATUS_CONFIG[nextStatus]?.label || nextStatus}
                  </Button>
                ))}
                {allowedNext.length === 0 && (
                  <p className="text-xs text-muted-foreground">
                    Terminal status reached ({STATUS_CONFIG[request.status]?.label}).
                  </p>
                )}
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-1 w-full justify-start"
                  onClick={() => setVisibilityDialog(true)}
                >
                  {request.visibility === 'VISIBLE' ? (
                    <>
                      <EyeOff className="h-3.5 w-3.5" />
                      Hide Request
                    </>
                  ) : (
                    <>
                      <Eye className="h-3.5 w-3.5" />
                      Make Visible
                    </>
                  )}
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Status Transition Confirmation Dialog */}
      <Dialog
        open={statusDialog.open}
        onOpenChange={(open) => !open && setStatusDialog({ open: false, nextStatus: '', remarks: '' })}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Status Transition</DialogTitle>
            <DialogDescription>
              Transition this request to{' '}
              <strong>{STATUS_CONFIG[statusDialog.nextStatus]?.label}</strong>?
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2 py-2">
            <Label htmlFor="transition-remarks">Remarks (optional)</Label>
            <Textarea
              id="transition-remarks"
              rows={3}
              value={statusDialog.remarks}
              onChange={(e) =>
                setStatusDialog((prev) => ({ ...prev, remarks: e.target.value }))
              }
              placeholder="Add context for this decision..."
            />
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setStatusDialog({ open: false, nextStatus: '', remarks: '' })}
            >
              Cancel
            </Button>
            <Button
              variant={statusDialog.nextStatus === 'REJECTED' ? 'destructive' : 'default'}
              disabled={statusMutation.isPending}
              onClick={() =>
                statusMutation.mutate({
                  status: statusDialog.nextStatus,
                  remarks: statusDialog.remarks,
                })
              }
            >
              Confirm Update
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Visibility Confirmation Dialog */}
      <Dialog open={visibilityDialog} onOpenChange={setVisibilityDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Visibility Change</DialogTitle>
            <DialogDescription>
              Are you sure you want to change visibility to{' '}
              <strong>{nextVisibility}</strong>?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setVisibilityDialog(false)}>
              Cancel
            </Button>
            <Button
              disabled={visibilityMutation.isPending}
              onClick={() => visibilityMutation.mutate(nextVisibility)}
            >
              Confirm
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Remarks Dialog */}
      <Dialog
        open={remarksDialog.open}
        onOpenChange={(open) => !open && setRemarksDialog({ open: false, remarks: '' })}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Update Administrator Remarks</DialogTitle>
          </DialogHeader>
          <div className="space-y-2 py-2">
            <Label htmlFor="admin-remarks-input">Remarks</Label>
            <Textarea
              id="admin-remarks-input"
              rows={4}
              value={remarksDialog.remarks}
              onChange={(e) =>
                setRemarksDialog((prev) => ({ ...prev, remarks: e.target.value }))
              }
              placeholder="Enter administrator remarks..."
            />
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setRemarksDialog({ open: false, remarks: '' })}
            >
              Cancel
            </Button>
            <Button
              disabled={remarksMutation.isPending}
              onClick={() => remarksMutation.mutate(remarksDialog.remarks)}
            >
              Save Remarks
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
