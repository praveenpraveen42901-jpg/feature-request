import { z } from 'zod';

export const createRequestSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, 'Title must be at least 3 characters')
    .max(150, 'Title must not exceed 150 characters'),
  description: z
    .string()
    .trim()
    .min(10, 'Description must be at least 10 characters')
    .max(2000, 'Description must not exceed 2000 characters'),
  category: z.enum([
    'GENERAL',
    'USER_INTERFACE',
    'PERFORMANCE',
    'SECURITY',
    'INTEGRATION',
    'ACCESSIBILITY',
    'FUNCTIONALITY',
    'OTHER',
  ]),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH']),
});
