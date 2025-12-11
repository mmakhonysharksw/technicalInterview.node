import { OpenApiGeneratorV31 } from '@asteasolutions/zod-to-openapi';
import { z } from 'zod';
import {
  StationSchema,
  StationArraySchema,
  ErrorSchema,
} from '../validation/station-response.schema.js';
import {
  GetAllStationsRequestSchema,
  GetNearbyRequestSchema,
  GetByIdRequestSchema,
} from '../validation/station.schema.js';

// Initialize OpenAPI generator - it will handle component registration
const generator = new OpenApiGeneratorV31([
  StationSchema,
  StationArraySchema,
  ErrorSchema,
]);

// Helper function to extract parameters from Zod schemas - SINGLE SOURCE OF TRUTH
function extractParametersFromSchema(
  schema: z.ZodType,
  paramLocation: 'query' | 'path',
): any[] {
  const parameters: any[] = [];

  if (schema instanceof z.ZodObject) {
    const shape = schema.shape as Record<string, any>;
    Object.entries(shape).forEach(([key, field]) => {
      const zodSchema = field as any;
      const description = zodSchema._def?.openapi?.description || '';
      const example = zodSchema._def?.openapi?.example;
      const isRequired = !zodSchema.isOptional?.();

      // Get the OpenAPI type info
      let schemaType: any = { type: 'string' };
      if (zodSchema instanceof z.ZodNumber) {
        schemaType = { type: 'number' };
      } else if (zodSchema instanceof z.ZodBoolean) {
        schemaType = { type: 'boolean' };
      }

      parameters.push({
        in: paramLocation,
        name: key,
        required: isRequired,
        schema: schemaType,
        description,
        ...(example !== undefined && { example }),
      });
    });
  }

  return parameters;
}
const baseSpec = {
  openapi: '3.1.0',
  info: {
    title: 'Electric Charging Stations API',
    version: '1.0.0',
    description:
      'API that provides information about electric charging stations',
    contact: {
      name: 'API Support',
      url: 'https://github.com/mmakhonysharksw/technicalInterview.node',
    },
  },
  servers: [
    {
      url: 'http://localhost:3000',
      description: 'Development server',
    },
  ],
};

const generatedDoc = generator.generateDocument(baseSpec as any);

// Manually maintain schemas with descriptions (derived from response.schema.ts)
// This is the single source where all descriptions live, synchronized with Zod validations
const schemas: Record<string, any> = {
  Station: {
    type: 'object',
    properties: {
      id: {
        type: 'string',
        format: 'uuid',
        description: 'Unique identifier for the station',
        example: '550e8400-e29b-41d4-a716-446655440000',
      },
      num: { type: 'integer', description: 'Station number', example: 1 },
      lat: {
        type: 'number',
        description: 'Latitude coordinate',
        example: 40.7128,
      },
      lon: {
        type: 'number',
        description: 'Longitude coordinate',
        example: -74.006,
      },
      status: {
        type: 'string',
        enum: ['AVAILABLE', 'OUTOFSERVICE', 'OCCUPIED'],
        description: 'Current status of the station',
        example: 'AVAILABLE',
      },
      fastCharge: {
        type: 'boolean',
        description: 'Whether the station supports fast charging',
        example: true,
      },
      serialNumber: {
        type: 'string',
        description: 'Unique serial number of the station',
        example: 'SN123456789',
      },
      address: {
        type: 'string',
        description: 'Physical address of the station',
        example: '123 Main St, New York, NY 10001',
      },
      flexProgram: {
        type: 'boolean',
        description: 'Whether the station is part of flex program',
        example: false,
      },
      maxPower: {
        type: 'integer',
        description: 'Maximum power capacity in kW',
        example: 50,
      },
      managed: {
        type: 'string',
        description: 'Name of the managed organization',
        example: 'Tesla Energy',
      },
      powerCategory: {
        type: 'string',
        description: 'Power category name',
        example: 'Fast Charging',
      },
    },
    required: [
      'id',
      'num',
      'lat',
      'lon',
      'status',
      'serialNumber',
      'address',
      'maxPower',
    ],
  },
  StationArray: {
    type: 'array',
    items: { $ref: '#/components/schemas/Station' },
  },
  Error: {
    type: 'object',
    properties: {
      message: {
        type: 'string',
        description: 'Error message',
        example: 'Bad Request',
      },
      statusCode: { type: 'integer', example: 400 },
    },
    required: ['message', 'statusCode'],
  },
};
const paths: Record<string, any> = {
  '/api/stations': {
    get: {
      summary: 'Get all stations',
      description:
        'Retrieve a paginated list of all electric charging stations',
      tags: ['Stations'],
      parameters: extractParametersFromSchema(
        GetAllStationsRequestSchema.shape.query,
        'query',
      ),
      responses: {
        200: {
          description: 'Successfully retrieved stations',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/StationArray' },
            },
          },
        },
        400: {
          description: 'Invalid query parameters',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/Error' },
            },
          },
        },
        500: {
          description: 'Internal server error',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/Error' },
            },
          },
        },
      },
    },
  },
  '/api/stations/nearby': {
    get: {
      summary: 'Get nearby stations',
      description:
        'Find all charging stations within a specified radius of given coordinates',
      tags: ['Stations'],
      parameters: extractParametersFromSchema(
        GetNearbyRequestSchema.shape.query,
        'query',
      ),
      responses: {
        200: {
          description: 'Successfully retrieved nearby stations',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/StationArray' },
            },
          },
        },
        400: {
          description: 'Invalid query parameters or missing required fields',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/Error' },
            },
          },
        },
        500: {
          description: 'Internal server error',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/Error' },
            },
          },
        },
      },
    },
  },
  '/api/stations/{id}': {
    get: {
      summary: 'Get station by ID',
      description:
        'Retrieve detailed information about a specific charging station',
      tags: ['Stations'],
      parameters: [
        ...extractParametersFromSchema(
          GetByIdRequestSchema.shape.params,
          'path',
        ),
        ...extractParametersFromSchema(
          GetByIdRequestSchema.shape.query,
          'query',
        ),
      ],
      responses: {
        200: {
          description: 'Successfully retrieved station',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/Station' },
            },
          },
        },
        400: {
          description: 'Invalid station ID',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/Error' },
            },
          },
        },
        404: {
          description: 'Station not found',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/Error' },
            },
          },
        },
        500: {
          description: 'Internal server error',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/Error' },
            },
          },
        },
      },
    },
  },
};

export const swaggerSpec = {
  ...generatedDoc,
  components: {
    schemas,
  },
  paths: {
    ...generatedDoc.paths,
    ...paths,
  },
};
