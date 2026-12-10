import { Router } from 'express';
import mongoose from 'mongoose';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();

const CONNECTION_STATES = ['disconnected', 'connected', 'connecting', 'disconnecting'];

router.get(
  '/',
  asyncHandler(async (req, res) => {
    res.status(200).json({
      success: true,
      message: 'JobTrail API is running',
      data: {
        uptime: process.uptime(),
        timestamp: new Date().toISOString(),
        database: CONNECTION_STATES[mongoose.connection.readyState] ?? 'unknown',
      },
    });
  }),
);

export default router;
