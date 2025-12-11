export const generateStationByIdKey = (id: string): string => {
  return `station:${id}`;
};

export const generateNearbyStationsKey = (
  lat: number,
  lng: number,
  radius: number,
  limit?: number,
  offset?: number,
): string => {
  return `nearby:${lat}:${lng}:${radius}:${limit ?? 'all'}:${offset ?? 0}`;
};
