import { Trip } from '@shared/models/trip';
import { TripStatus } from '@shared/models/trip-status';

export interface ClientAssignmentTrip {
  trip: Trip;
  status: TripStatus;
}
