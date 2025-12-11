import { injectable } from 'tsyringe';
import { prisma } from '../prisma.js';
import { StationWithoutId } from '../validation/station-response.schema.js';

const stationSelect = {
  num: true,
  lat: true,
  lon: true,
  status: true,
  fastCharge: true,
  serialNumber: true,
  address: true,
  flexProgram: true,
  maxPower: true,
  managed: {
    select: {
      organizationName: true,
    },
  },
  powerCategory: {
    select: {
      category: true,
    },
  },
};

@injectable()
export class StationsRepository {
  private mapStation(
    station: Omit<StationWithoutId, 'managed' | 'powerCategory'> & {
      managed: { organizationName: string } | null;
      powerCategory: { category: string } | null;
    },
  ): StationWithoutId {
    const { managed, powerCategory, ...rest } = station;

    return {
      ...rest,
      managed: managed?.organizationName ?? '',
      powerCategory: powerCategory?.category ?? '',
    };
  }

  public async getAllStations({
    limit,
    offset,
  }: {
    limit?: number;
    offset?: number;
  }) {
    const stations = await prisma.station.findMany({
      take: limit,
      skip: offset ?? 0,
      select: stationSelect,
    });

    return stations.map((station) => this.mapStation(station));
  }

  public async getStationById(id: string) {
    const station = await prisma.station.findUnique({
      where: { serialNumber: id },
      select: stationSelect,
    });

    if (!station) {
      return null;
    }

    return this.mapStation(station);
  }
}
