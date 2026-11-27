import { v4 as uuidv4 } from 'uuid';
import { CampusLocation, ICampusLocation } from '../models/CampusLocation';
import { NotFoundError, ForbiddenError } from '../utils/errors';

export async function listLocations(userRole: string, userHostel?: string) {
  const query: Record<string, unknown> = { isActive: true };
  if (userRole === 'hostel_admin' && userHostel) query.hostel = userHostel;
  return CampusLocation.find(query).sort({ hostel: 1, name: 1 }).lean();
}

export async function getLocationByCode(locationCode: string) {
  const loc = await CampusLocation.findOne({ locationCode, isActive: true }).lean();
  if (!loc) throw new NotFoundError('Location not found');
  // Return only display-safe fields — no createdBy or internal metadata
  return {
    locationCode: loc.locationCode,
    name: loc.name,
    hostel: loc.hostel,
    building: loc.building,
    floor: loc.floor,
    facilityType: loc.facilityType,
  };
}

export async function getLocationById(id: string) {
  const loc = await CampusLocation.findById(id);
  if (!loc) throw new NotFoundError('Location not found');
  return loc;
}

export async function createLocation(
  data: Pick<ICampusLocation, 'name' | 'hostel' | 'building' | 'floor' | 'facilityType' | 'description'>,
  createdBy: string,
) {
  const locationCode = uuidv4();
  return CampusLocation.create({ ...data, locationCode, createdBy, isActive: true });
}

export async function updateLocation(
  id: string,
  data: Partial<Pick<ICampusLocation, 'name' | 'hostel' | 'building' | 'floor' | 'facilityType' | 'description' | 'isActive'>>,
  userRole: string,
  userHostel?: string,
) {
  const loc = await CampusLocation.findById(id);
  if (!loc) throw new NotFoundError('Location not found');
  if (userRole === 'hostel_admin' && userHostel && loc.hostel !== userHostel) {
    throw new ForbiddenError();
  }
  Object.assign(loc, data);
  await loc.save();
  return loc;
}
