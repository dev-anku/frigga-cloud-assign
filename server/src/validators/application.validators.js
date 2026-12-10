import { z } from 'zod';
import { APPLICATION_STATUSES } from '../utils/constants.js';

const optionalText = (max) =>
  z.preprocess(
    (value) => (value === '' || value === null ? undefined : value),
    z.string().trim().max(max).optional(),
  );

const optionalUrl = z.preprocess(
  (value) => (value === '' || value === null ? undefined : value),
  z.string().trim().max(500, 'Job link is too long').url('Job link must be a valid URL').optional(),
);

const optionalSalary = z.preprocess(
  (value) => (value === '' || value === null ? undefined : value),
  z.coerce.number().min(0, 'Salary cannot be negative').optional(),
);

const optionalDate = z.preprocess(
  (value) => (value === '' || value === null ? undefined : value),
  z.coerce.date({ message: 'Invalid date' }).optional(),
);

const applicationFields = {
  company: z
    .string()
    .trim()
    .min(1, 'Company is required')
    .max(120, 'Company must be at most 120 characters'),
  role: z
    .string()
    .trim()
    .min(1, 'Role is required')
    .max(120, 'Role must be at most 120 characters'),
  location: optionalText(120),
  jobLink: optionalUrl,
  salaryMin: optionalSalary,
  salaryMax: optionalSalary,
  notes: optionalText(5000),
  appliedDate: optionalDate,
  followUpDate: optionalDate,
};

export const createApplicationSchema = z.object({
  ...applicationFields,
  status: z.enum(APPLICATION_STATUSES).default('wishlist'),
});

export const updateApplicationSchema = z.object(applicationFields).partial();

export const updateStatusSchema = z.object({
  status: z.enum(APPLICATION_STATUSES, { message: 'Invalid status' }),
  note: z.string().trim().max(500, 'Note must be at most 500 characters').optional(),
});
