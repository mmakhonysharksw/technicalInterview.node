import type { Request, Response, NextFunction } from 'express';
import { AppError } from '../errors/app.errors.js';
import { logger } from '../utils/logger.js';

export const errorHandler = (
  err: AppError | Error,
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const statusCode = err instanceof AppError ? err.statusCode : 500;
  const message =
    err instanceof AppError && err.isOperational
      ? err.message
      : 'Internal Server Error';

  logger.error(
    {
      err,
      statusCode,
      path: req.path,
      method: req.method,
    },
    'Request failed',
  );

  res.status(statusCode).json({
    message,
  });
};
