import { Router } from 'express';
import { container } from 'tsyringe';
import { StationsController } from '../controllers/station.controller.js';
import {
  cacheNearby,
  cacheById,
} from '../middlewares/stationCache.middleware.js';
import {
  GetAllStationsRequestSchema,
  GetByIdRequestSchema,
  GetNearbyRequestSchema,
} from '../validation/station.schema.js';
import { validate } from '../middlewares/validation.middleware.js';

const router = Router();


const stationsController = container.resolve(StationsController);

router.get(
  '/',
  [validate(GetAllStationsRequestSchema)],
  stationsController.getStations,
);
router.get(
  '/nearby',
  [validate(GetNearbyRequestSchema), cacheNearby],
  stationsController.getNearbyStations,
);
router.get(
  '/:id',
  [validate(GetByIdRequestSchema), cacheById],
  stationsController.getStationById,
);

export default router;
