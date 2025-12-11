import { injectable, inject } from 'tsyringe';
import { Request, Response, NextFunction, RequestHandler } from 'express';
import {
  StationService,
} from '../service/station.service.js';
import {
  BadRequestError,
  NotFoundError,
} from '../errors/app.errors.js';
import type {
  GetAllStationsRequestValidation,
  GetNearbyRequestValidation,
} from '../validation/station.schema.js';

@injectable()
export class StationsController {
  private stationService: StationService;

  constructor(@inject(StationService) stationService: StationService) {
    this.stationService = stationService;
  }

  public getStations: RequestHandler = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const validated = req.validated as
        | GetAllStationsRequestValidation
        | undefined;
      if (!validated) {
        throw new BadRequestError('Validation data missing');
      }
      const { limit, offset } = validated.query;
      const getAllStations = await this.stationService.getAllStations({
        limit,
        offset,
      });
      res.json(getAllStations);
    } catch (error) {
      next(error);
    }
  };

  public getStationById = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      if (!req.params.id) {
        throw new BadRequestError('Station ID is required');
      }
      const station = await this.stationService.getStationById(req.params.id);
      if (!station) {
        throw new NotFoundError('Station not found');
      }
      res.json(station);
    } catch (error) {
      next(error);
    }
  };

  public getNearbyStations: RequestHandler = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const validated = req.validated as
        | GetNearbyRequestValidation
        | undefined;
      if (!validated) {
        throw new BadRequestError('Validation data missing');
      }
      const nearbyStations = await this.stationService.getNearbyStations(
        validated.query,
      );
      res.json(nearbyStations);
    } catch (error) {
      next(error);
    }
  };
}
