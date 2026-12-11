import { Application } from '../models/application.model.js';
import { ApiError } from '../utils/ApiError.js';
import { STATUS_TRANSITIONS } from '../utils/constants.js';
import { startOfDayUTC } from '../utils/date.js';
import { escapeRegExp } from '../utils/escapeRegExp.js';

const DATE_ONLY_FIELDS = ['appliedDate', 'followUpDate'];

function normalizeDateOnlyFields(data) {
  const normalized = { ...data };

  for (const field of DATE_ONLY_FIELDS) {
    if (normalized[field] instanceof Date) {
      normalized[field] = startOfDayUTC(normalized[field]);
    }
  }

  return normalized;
}

function ensureSalaryRange(salaryMin, salaryMax) {
  if (salaryMin != null && salaryMax != null && salaryMax < salaryMin) {
    throw new ApiError(400, 'Validation failed', [
      { field: 'salaryMax', message: 'salaryMax must be greater than or equal to salaryMin' },
    ]);
  }
}

function mergedValue(application, data, field) {
  return Object.hasOwn(data, field) ? data[field] : application[field];
}

function buildSort(sort) {
  if (!sort) {
    return { createdAt: -1 };
  }

  const descending = sort.startsWith('-');
  const field = descending ? sort.slice(1) : sort;
  return { [field]: descending ? -1 : 1 };
}

function findApplicationPage(filter, sort, skip, limit) {
  if (sort === 'followUpDate') {
    return Application.aggregate([
      { $match: filter },
      {
        $addFields: {
          followUpSort: { $ifNull: ['$followUpDate', new Date('9999-12-31T00:00:00.000Z')] },
        },
      },
      { $sort: { followUpSort: 1, _id: 1 } },
      { $skip: skip },
      { $limit: limit },
      { $unset: ['followUpSort', '__v'] },
    ]);
  }

  return Application.find(filter).sort(buildSort(sort)).skip(skip).limit(limit);
}

export async function createApplication(userId, data) {
  const normalized = normalizeDateOnlyFields(data);
  ensureSalaryRange(normalized.salaryMin, normalized.salaryMax);

  return Application.create({
    ...normalized,
    userId,
    statusHistory: [
      {
        status: normalized.status,
        changedAt: new Date(),
        note: 'Application created',
      },
    ],
  });
}

export async function listApplications(
  userId,
  { page = 1, limit = 10, search, status, sort } = {},
) {
  const filter = { userId };

  if (status) {
    filter.status = status;
  }

  if (search) {
    const pattern = new RegExp(escapeRegExp(search), 'i');
    filter.$or = [{ company: pattern }, { role: pattern }];
  }

  const skip = (page - 1) * limit;

  const [applications, total] = await Promise.all([
    findApplicationPage(filter, sort, skip, limit),
    Application.countDocuments(filter),
  ]);

  return {
    applications,
    meta: {
      page,
      limit,
      total,
      totalPages: total === 0 ? 0 : Math.ceil(total / limit),
    },
  };
}

export async function getApplication(userId, applicationId) {
  const application = await Application.findOne({ _id: applicationId, userId });
  if (!application) {
    throw new ApiError(404, 'Application not found');
  }
  return application;
}

export async function updateApplication(userId, applicationId, data) {
  const application = await getApplication(userId, applicationId);
  const normalized = normalizeDateOnlyFields(data);

  ensureSalaryRange(
    mergedValue(application, normalized, 'salaryMin'),
    mergedValue(application, normalized, 'salaryMax'),
  );

  Object.assign(application, normalized);
  await application.save();
  return application;
}

export async function deleteApplication(userId, applicationId) {
  const application = await Application.findOneAndDelete({ _id: applicationId, userId });
  if (!application) {
    throw new ApiError(404, 'Application not found');
  }
  return application;
}

export async function changeStatus(userId, applicationId, { status, note }) {
  const application = await getApplication(userId, applicationId);

  if (application.status === status) {
    throw new ApiError(400, `Application is already in status "${status}"`);
  }

  const allowed = STATUS_TRANSITIONS[application.status] ?? [];
  if (!allowed.includes(status)) {
    throw new ApiError(400, `Cannot move from "${application.status}" to "${status}"`);
  }

  application.status = status;
  application.statusHistory.push({ status, changedAt: new Date(), note });

  if (status === 'applied' && !application.appliedDate) {
    application.appliedDate = startOfDayUTC();
  }

  await application.save();
  return application;
}
