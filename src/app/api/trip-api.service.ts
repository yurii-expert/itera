import { Observable } from 'rxjs';
import { Trip } from '@shared/models/trip';
import { TripRequest } from '@shared/models/trip-request';
import { TripAssignment } from '@shared/models/trip-assignment';
import { ClientProfile } from '@shared/models/client-profile';
import { ClientAssignmentTrip } from '@shared/models/client-assignment-trip';
import { TripStatus } from '@shared/models/trip-status';

export abstract class TripApiService {
  abstract getTrips(): Observable<Trip[]>;
  abstract getTrip(id: number): Observable<Trip>;
  abstract getAssignedClients(id: number): Observable<TripAssignment[]>;
  abstract saveAssignedClients(id: number, clients: ClientProfile['username'][]): Observable<void>;
  abstract createTrip(request: TripRequest): Observable<Trip>;
  abstract updateTrip(request: Partial<TripRequest>): Observable<Trip>;
  abstract deleteTrip(id: number): Observable<void>;

  abstract getAssignedTrips(username: string): Observable<ClientAssignmentTrip[]>;
  abstract saveAssignedTripStatus(username: string, tripId: number, status: TripStatus): Observable<void>;
}
