export const STATUS_CONFIG = {
  PENDING: {
    label: 'Pending',
    badgeClass: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
    dotClass: 'bg-amber-500',
    color: '#F59E0B',
  },
  UNDER_REVIEW: {
    label: 'Under Review',
    badgeClass: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
    dotClass: 'bg-blue-500',
    color: '#3B82F6',
  },
  APPROVED: {
    label: 'Approved',
    badgeClass: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
    dotClass: 'bg-emerald-500',
    color: '#10B981',
  },
  REJECTED: {
    label: 'Rejected',
    badgeClass: 'bg-red-500/10 text-red-500 border-red-500/20',
    dotClass: 'bg-red-500',
    color: '#EF4444',
  },
  IN_PROGRESS: {
    label: 'In Progress',
    badgeClass: 'bg-indigo-500/10 text-indigo-600 border-indigo-500/20',
    dotClass: 'bg-indigo-600 dark:bg-indigo-400',
    color: '#3730A3',
  },
  COMPLETED: {
    label: 'Completed',
    badgeClass: 'bg-green-500/10 text-green-500 border-green-500/20',
    dotClass: 'bg-green-500',
    color: '#22C55E',
  },
};

export const PRIORITY_CONFIG = {
  LOW: {
    label: 'Low',
    badgeClass: 'bg-slate-500/10 text-slate-400 border-slate-500/20',
  },
  MEDIUM: {
    label: 'Medium',
    badgeClass: 'bg-sky-500/10 text-sky-400 border-sky-500/20',
  },
  HIGH: {
    label: 'High',
    badgeClass: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
  },
};

export const CATEGORIES = [
  { value: 'GENERAL', label: 'General' },
  { value: 'USER_INTERFACE', label: 'User Interface' },
  { value: 'PERFORMANCE', label: 'Performance' },
  { value: 'SECURITY', label: 'Security' },
  { value: 'INTEGRATION', label: 'Integration' },
  { value: 'ACCESSIBILITY', label: 'Accessibility' },
  { value: 'FUNCTIONALITY', label: 'Functionality' },
  { value: 'OTHER', label: 'Other' },
];

export const PRIORITIES = [
  { value: 'LOW', label: 'Low' },
  { value: 'MEDIUM', label: 'Medium' },
  { value: 'HIGH', label: 'High' },
];

export const ALLOWED_STATUS_TRANSITIONS = {
  PENDING: ['UNDER_REVIEW', 'REJECTED'],
  UNDER_REVIEW: ['APPROVED', 'REJECTED'],
  APPROVED: ['IN_PROGRESS'],
  IN_PROGRESS: ['COMPLETED'],
  REJECTED: [],
  COMPLETED: [],
};

export function getCategoryLabel(value) {
  return CATEGORIES.find((c) => c.value === value)?.label || value;
}

export function formatDate(dateString) {
  if (!dateString) return '—';
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(dateString));
}

export function formatDateTime(dateString) {
  if (!dateString) return '—';
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(dateString));
}
