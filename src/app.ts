import express from 'express';
import swaggerUi from 'swagger-ui-express';
import morgan from 'morgan';
import { errorHandler } from './middlewares/errorHandler.middleware.js';
import publicRouter from './routes/index.js';
import { swaggerSpec } from './swagger/swagger.js';
import cors from 'cors';
import helmet from 'helmet';

const app = express();

app.use(express.json());
app.use(cors());
app.use(helmet());
app.use(morgan('combined'));

// Swagger documentation
app.use(
  '/api-docs',
  swaggerUi.serve,
  swaggerUi.setup(swaggerSpec, {
    swaggerOptions: {
      url: '/api-docs/json',
    },
  }),
);

// Swagger spec endpoint
app.get('/api-docs/json', (req, res) => {
  res.json(swaggerSpec);
});

// Routes
app.use('/api', publicRouter);

// Global error handler (should be after routes)
app.use(errorHandler);

export default app;
