import { TripStatus } from '@shared/models/trip-status';

export interface TripAssignment {
  tripId: number;
  username: string;
  status: TripStatus;
}
