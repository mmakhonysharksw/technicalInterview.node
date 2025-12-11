import { z } from 'zod';
import { extendZodWithOpenApi } from '@asteasolutions/zod-to-openapi';

extendZodWithOpenApi(z);

// Pagination parameters
const PaginationParams = z.object({
  limit: z.preprocess(
    (val) => (val ? Number(val) : undefined),
    z
      .number()
      .int()
      .positive()
      .optional()
      .openapi({ description: 'Number of results to return', example: 10 }),
  ),
  offset: z.preprocess(
    (val) => (val ? Number(val) : undefined),
    z
      .number()
      .int()
      .nonnegative()
      .optional()
      .openapi({ description: 'Number of results to skip', example: 0 }),
  ),
});

export const GetAllStationsRequestSchema = z.object({
  query: PaginationParams,
});

export const GetNearbyRequestSchema = z.object({
  query: z.object({
    lat: z.preprocess(
      (val) => Number(val),
      z
        .number()
        .min(-90)
        .max(90)
        .openapi({ description: 'Latitude coordinate', example: 40.7128 }),
    ),
    lng: z.preprocess(
      (val) => Number(val),
      z
        .number()
        .min(-180)
        .max(180)
        .openapi({ description: 'Longitude coordinate', example: -74.006 }),
    ),
    radius: z.preprocess(
      (val) => Number(val),
      z
        .number()
        .positive()
        .openapi({ description: 'Search radius in kilometers', example: 5 }),
    ),
    ...PaginationParams.shape,
  }),
  params: z.object({}).optional(),
});

export const GetByIdRequestSchema = z.object({
  params: z.object({
    id: z.preprocess(
      (val) => String(val),
      z.string().nonempty().openapi({
        description: 'Station ID (UUID)',
        example: '550e8400-e29b-41d4-a716-446655440000',
      }),
    ),
  }),
  query: PaginationParams,
});

export type GetAllStationsRequestValidation = z.infer<
  typeof GetAllStationsRequestSchema
>;
export type GetNearbyRequestValidation = z.infer<typeof GetNearbyRequestSchema>;
export type GetByIdRequestValidation = z.infer<typeof GetByIdRequestSchema>;
