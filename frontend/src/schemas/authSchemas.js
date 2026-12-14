import { z } from 'zod';

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'Email is required')
    .email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Name must be at least 2 characters')
    .max(80, 'Name must not exceed 80 characters'),
  email: z
    .string()
    .trim()
    .min(1, 'Email is required')
    .email('Please enter a valid email address'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .refine((val) => new TextEncoder().encode(val).length <= 72, {
      message: 'Password must not exceed 72 bytes',
    })
    .refine((val) => /[A-Z]/.test(val), {
      message: 'Include at least one uppercase letter',
    })
    .refine((val) => /[a-z]/.test(val), {
      message: 'Include at least one lowercase letter',
    })
    .refine((val) => /[0-9]/.test(val), {
      message: 'Include at least one number',
    })
    .refine((val) => /[^A-Za-z0-9]/.test(val), {
      message: 'Include at least one special character',
    }),
});
