import { z } from 'zod';
import { extendZodWithOpenApi } from '@asteasolutions/zod-to-openapi';

extendZodWithOpenApi(z);

// Response schemas
export const StationSchema = z
  .object({
    id: z.string().uuid().openapi({
      description: 'Unique identifier for the station',
      example: '550e8400-e29b-41d4-a716-446655440000',
    }),
    num: z
      .number()
      .int()
      .openapi({ description: 'Station number', example: 1 }),
    lat: z
      .number()
      .openapi({ description: 'Latitude coordinate', example: 40.7128 }),
    lon: z
      .number()
      .openapi({ description: 'Longitude coordinate', example: -74.006 }),
    status: z.enum(['AVAILABLE', 'OUTOFSERVICE', 'OCCUPIED']).openapi({
      description: 'Current status of the station',
      example: 'AVAILABLE',
    }),
    fastCharge: z.boolean().openapi({
      description: 'Whether the station supports fast charging',
      example: true,
    }),
    serialNumber: z.string().openapi({
      description: 'Unique serial number of the station',
      example: 'SN123456789',
    }),
    address: z.string().openapi({
      description: 'Physical address of the station',
      example: '123 Main St, New York, NY 10001',
    }),
    flexProgram: z.boolean().openapi({
      description: 'Whether the station is part of flex program',
      example: false,
    }),
    maxPower: z
      .number()
      .int()
      .openapi({ description: 'Maximum power capacity in kW', example: 50 }),
    managed: z.string().openapi({
      description: 'Name of the managed organization',
      example: 'Tesla Energy',
    }),
    powerCategory: z.string().openapi({
      description: 'Power category name',
      example: 'Fast Charging',
    }),
  })
  .openapi({ title: 'Station' });

export const StationArraySchema = z
  .array(StationSchema)
  .openapi({ title: 'StationArray' });

export const ErrorSchema = z
  .object({
    message: z
      .string()
      .openapi({ description: 'Error message', example: 'Bad Request' }),
    statusCode: z.number().int().openapi({ example: 400 }),
  })
  .openapi({ title: 'Error' });

export type Station = z.infer<typeof StationSchema>;
export type StationWithoutId = Omit<Station, 'id'>;
