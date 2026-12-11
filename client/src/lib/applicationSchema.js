import { z } from 'zod';
import { ALL_STATUSES } from './status.js';
import { toDateInputValue, todayDateInputValue } from './format.js';

const optionalNumber = z.preprocess(
  (value) => (value === '' || value === null || value === undefined ? undefined : value),
  z.coerce.number({ message: 'Enter a number.' }).min(0, 'Salary cannot be negative.').optional(),
);

const optionalDate = z.preprocess(
  (value) => (value === '' || value === null || value === undefined ? undefined : value),
  z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Enter a valid date.')
    .optional(),
);

const optionalUrl = z.preprocess(
  (value) => (value === '' || value === null || value === undefined ? undefined : value),
  z.string().trim().max(500, 'Job link is too long.').url('Enter a valid URL.').optional(),
);

export const applicationFormSchema = z
  .object({
    company: z.string().trim().min(1, 'Enter the company name.').max(120, 'Company is too long.'),
    role: z.string().trim().min(1, 'Enter the role.').max(120, 'Role is too long.'),
    status: z.enum(ALL_STATUSES),
    appliedDate: optionalDate,
    followUpDate: optionalDate,
    location: z.string().trim().max(120, 'Location is too long.'),
    jobLink: optionalUrl,
    salaryMin: optionalNumber,
    salaryMax: optionalNumber,
    notes: z.string().trim().max(5000, 'Notes are too long.'),
  })
  .refine(
    (values) =>
      values.salaryMin == null || values.salaryMax == null || values.salaryMax >= values.salaryMin,
    { path: ['salaryMax'], message: 'Must be at least the minimum salary.' },
  );

export function applicationFormDefaults(application) {
  return {
    company: application?.company ?? '',
    role: application?.role ?? '',
    status: application?.status ?? 'applied',
    appliedDate: application ? toDateInputValue(application.appliedDate) : todayDateInputValue(),
    followUpDate: application ? toDateInputValue(application.followUpDate) : '',
    location: application?.location ?? '',
    jobLink: application?.jobLink ?? '',
    salaryMin: application?.salaryMin ?? '',
    salaryMax: application?.salaryMax ?? '',
    notes: application?.notes ?? '',
  };
}

export function buildApplicationPayload(values, { includeStatus = false } = {}) {
  const payload = {
    company: values.company.trim(),
    role: values.role.trim(),
    appliedDate: values.appliedDate || null,
    followUpDate: values.followUpDate || null,
    location: values.location?.trim() || null,
    jobLink: values.jobLink?.trim() || null,
    salaryMin: values.salaryMin ?? null,
    salaryMax: values.salaryMax ?? null,
    notes: values.notes?.trim() || null,
  };

  if (includeStatus) {
    payload.status = values.status;
  }

  return payload;
}
