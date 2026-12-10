import { Application } from '../models/application.model.js';
import { ApiError } from '../utils/ApiError.js';
import { STATUS_TRANSITIONS } from '../utils/constants.js';

function ensureSalaryRange(salaryMin, salaryMax) {
  if (salaryMin != null && salaryMax != null && salaryMax < salaryMin) {
    throw new ApiError(400, 'Validation failed', [
      { field: 'salaryMax', message: 'salaryMax must be greater than or equal to salaryMin' },
    ]);
  }
}

export async function createApplication(userId, data) {
  ensureSalaryRange(data.salaryMin, data.salaryMax);

  return Application.create({
    ...data,
    userId,
    statusHistory: [
      {
        status: data.status,
        changedAt: new Date(),
        note: 'Application created',
      },
    ],
  });
}

export async function listApplications(userId) {
  return Application.find({ userId }).sort({ createdAt: -1 });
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

  ensureSalaryRange(
    data.salaryMin ?? application.salaryMin,
    data.salaryMax ?? application.salaryMax,
  );

  Object.assign(application, data);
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
    application.appliedDate = new Date();
  }

  await application.save();
  return application;
}
