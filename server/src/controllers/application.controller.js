import { asyncHandler } from '../utils/asyncHandler.js';
import {
  changeStatus as changeStatusService,
  createApplication,
  deleteApplication,
  getApplication,
  listApplications,
  updateApplication,
} from '../services/application.service.js';

export const create = asyncHandler(async (req, res) => {
  const application = await createApplication(req.user._id, req.body);

  res.status(201).json({
    success: true,
    message: 'Application created',
    data: { application },
  });
});

export const list = asyncHandler(async (req, res) => {
  const { applications, meta } = await listApplications(req.user._id, req.validatedQuery);

  res.status(200).json({
    success: true,
    data: { applications },
    meta,
  });
});

export const getOne = asyncHandler(async (req, res) => {
  const application = await getApplication(req.user._id, req.params.id);

  res.status(200).json({
    success: true,
    data: { application },
  });
});

export const update = asyncHandler(async (req, res) => {
  const application = await updateApplication(req.user._id, req.params.id, req.body);

  res.status(200).json({
    success: true,
    message: 'Application updated',
    data: { application },
  });
});

export const remove = asyncHandler(async (req, res) => {
  await deleteApplication(req.user._id, req.params.id);

  res.status(200).json({
    success: true,
    message: 'Application deleted',
  });
});

export const updateStatus = asyncHandler(async (req, res) => {
  const application = await changeStatusService(req.user._id, req.params.id, req.body);

  res.status(200).json({
    success: true,
    message: 'Status updated',
    data: { application },
  });
});
