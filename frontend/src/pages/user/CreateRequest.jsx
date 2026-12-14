import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { createRequestSchema } from '@/schemas/requestSchemas';
import { requestService } from '@/services/requestService';
import { CATEGORIES, PRIORITIES } from '@/utils/constants';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';

export default function CreateRequest() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [serverError, setServerError] = useState('');
  const [duplicateTitleError, setDuplicateTitleError] = useState('');

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(createRequestSchema),
    defaultValues: {
      title: '',
      description: '',
      category: 'GENERAL',
      priority: 'MEDIUM',
    },
  });

  const titleValue = watch('title') || '';
  const descriptionValue = watch('description') || '';

  const onSubmit = async (values) => {
    setServerError('');
    setDuplicateTitleError('');
    try {
      await requestService.createRequest(values);
      await queryClient.invalidateQueries({ queryKey: ['my-requests'] });
      await queryClient.invalidateQueries({ queryKey: ['my-requests-dashboard'] });
      toast.success('Feature request submitted');
      navigate('/requests');
    } catch (err) {
      if (err.code === 'DUPLICATE_TITLE') {
        const msg =
          'A feature request with this title already exists. Please use a distinct title.';
        setDuplicateTitleError(msg);
        toast.error(msg);
      } else {
        const msg = err.message || 'Failed to submit feature request.';
        setServerError(msg);
        toast.error(msg);
      }
    }
  };

  return (
    <div className="mx-auto max-w-[700px] space-y-6">
      <div>
        <h1 className="font-display text-[28px] font-semibold tracking-tight text-foreground">
          New feature request
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Describe the capability you need. Titles are checked globally for duplicates.
        </p>
      </div>

      <div className="rounded-card border border-border bg-surface p-6">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
          {serverError && (
            <div
              role="alert"
              className="rounded-md border border-red-500/30 bg-red-500/5 px-3.5 py-2.5 text-sm text-red-600 dark:text-red-400"
            >
              {serverError}
            </div>
          )}

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label htmlFor="title">Feature title</Label>
              <span className="font-mono text-xs text-muted-foreground">
                {titleValue.length}/150
              </span>
            </div>
            <Input
              id="title"
              placeholder="e.g., Keyboard shortcuts for quick navigation"
              maxLength={150}
              aria-invalid={Boolean(errors.title || duplicateTitleError)}
              {...register('title', {
                onChange: () => {
                  if (duplicateTitleError) setDuplicateTitleError('');
                },
              })}
            />
            {errors.title && (
              <p className="text-xs text-red-600 dark:text-red-400">
                {errors.title.message}
              </p>
            )}
            {duplicateTitleError && (
              <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400">
                {duplicateTitleError}
              </p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="category">Category</Label>
              <select
                id="category"
                className="flex h-10 w-full rounded-md border border-border bg-surface px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                {...register('category')}
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat.value} value={cat.value}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="priority">Priority</Label>
              <select
                id="priority"
                className="flex h-10 w-full rounded-md border border-border bg-surface px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                {...register('priority')}
              >
                {PRIORITIES.map((p) => (
                  <option key={p.value} value={p.value}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label htmlFor="description">Description</Label>
              <span className="font-mono text-xs text-muted-foreground">
                {descriptionValue.length}/2000
              </span>
            </div>
            <Textarea
              id="description"
              rows={6}
              maxLength={2000}
              placeholder="Explain the problem, expected behavior, and workflow impact..."
              className="bg-surface"
              {...register('description')}
            />
            {errors.description && (
              <p className="text-xs text-red-600 dark:text-red-400">
                {errors.description.message}
              </p>
            )}
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-border pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate(-1)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Submitting...
                </>
              ) : (
                'Submit Request'
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
