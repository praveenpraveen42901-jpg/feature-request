const { z } = require('zod');
const mongoose = require('mongoose');
const {
  CATEGORIES,
  PRIORITIES,
  STATUSES,
  VISIBILITIES,
} = require('../models/FeatureRequest');

const objectIdSchema = z
  .string()
  .refine((val) => mongoose.Types.ObjectId.isValid(val), {
    message: 'Invalid resource identifier',
  });

const createRequestSchema = z.object({
  body: z.object({
    title: z
      .string({ required_error: 'Title is required' })
      .trim()
      .min(3, 'Title must be at least 3 characters')
      .max(150, 'Title must not exceed 150 characters'),
    description: z
      .string({ required_error: 'Description is required' })
      .trim()
      .min(10, 'Description must be at least 10 characters')
      .max(2000, 'Description must not exceed 2000 characters'),
    category: z.enum(CATEGORIES).optional().default('GENERAL'),
    priority: z.enum(PRIORITIES).optional().default('MEDIUM'),
  }),
});

const requestIdParamSchema = z.object({
  params: z.object({
    id: objectIdSchema,
  }),
});

const updateStatusSchema = z.object({
  params: z.object({
    id: objectIdSchema,
  }),
  body: z.object({
    status: z.enum(STATUSES, {
      required_error: 'Status is required',
      invalid_type_error: 'Invalid status value',
    }),
    remarks: z
      .string()
      .trim()
      .max(1000, 'Remarks must not exceed 1000 characters')
      .optional(),
  }),
});

const updateVisibilitySchema = z.object({
  params: z.object({
    id: objectIdSchema,
  }),
  body: z.object({
    visibility: z.enum(VISIBILITIES, {
      required_error: 'Visibility is required',
      invalid_type_error: 'Invalid visibility value',
    }),
  }),
});

const updateRemarksSchema = z.object({
  params: z.object({
    id: objectIdSchema,
  }),
  body: z
    .object({
      remarks: z
        .string()
        .trim()
        .max(1000, 'Remarks must not exceed 1000 characters')
        .optional(),
      adminRemarks: z
        .string()
        .trim()
        .max(1000, 'Remarks must not exceed 1000 characters')
        .optional(),
    })
    .refine(
      (data) => typeof data.remarks === 'string' || typeof data.adminRemarks === 'string',
      { message: 'Remarks are required' }
    )
    .transform((data) => ({
      remarks: data.remarks !== undefined ? data.remarks : data.adminRemarks,
    })),
});

module.exports = {
  createRequestSchema,
  requestIdParamSchema,
  updateStatusSchema,
  updateVisibilitySchema,
  updateRemarksSchema,
};
