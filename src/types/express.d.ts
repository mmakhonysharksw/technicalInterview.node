import 'express';

declare module 'express-serve-static-core' {
  interface Request {
    /**
     * Result of the Zod validation middleware containing parsed params/query.
     */
    validated?: unknown;
  }
}
