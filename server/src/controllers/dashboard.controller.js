import { asyncHandler } from '../utils/asyncHandler.js';
import { getActivity, getFollowUps, getSummary } from '../services/dashboard.service.js';

export const summary = asyncHandler(async (req, res) => {
  const data = await getSummary(req.user._id);

  res.status(200).json({ success: true, data });
});

export const activity = asyncHandler(async (req, res) => {
  const data = await getActivity(req.user._id, req.validatedQuery);

  res.status(200).json({ success: true, data });
});

export const followUps = asyncHandler(async (req, res) => {
  const data = await getFollowUps(req.user._id);

  res.status(200).json({ success: true, data });
});
