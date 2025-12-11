import { Request, Response, NextFunction, RequestHandler } from 'express';
import { ZodTypeAny } from 'zod';
import { ValidationError } from '../errors/app.errors.js';

export const validate = (schema: ZodTypeAny): RequestHandler => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const result = schema.safeParse({
      query: req.query,
      params: req.params,
    });

    if (!result.success) {
      throw new ValidationError(result.error.message);
    }

    const parsed = result.data;
    // Preserve parsed values so downstream handlers can rely on validated types
    req.validated = parsed;
    next();
  };
};
