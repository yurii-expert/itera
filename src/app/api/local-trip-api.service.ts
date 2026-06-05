import { TripApiService } from '@api/trip-api.service';
import { inject } from '@angular/core';
import { LocalStateService } from '@shared/services/local-state.service';
import { delay, Observable, of } from 'rxjs';
import { Trip } from '@shared/models/trip';
import { TripRequest } from '@shared/models/trip-request';
import { TripAssignment } from '@shared/models/trip-assignment';
import { ClientProfile } from '@shared/models/client-profile';
import { ClientAssignmentTrip } from '@shared/models/client-assignment-trip';
import { TripStatus } from '@shared/models/trip-status';

export class LocalTripApiService extends TripApiService {
  private readonly stateService = inject(LocalStateService);

  private readonly delay = this.stateService.apiDelay;

  override getTrips(): Observable<Trip[]> {
    return of(this.stateService.trips()).pipe(delay(this.delay));
  }

  override getTrip(id: number): Observable<Trip> {
    return this.stateService.getTrip(id).pipe(delay(this.delay));
  }

  override getAssignedClients(id: number): Observable<TripAssignment[]> {
    return of(this.stateService.tripAssignments().filter(assignment => assignment.tripId === id)).pipe(
      delay(this.delay),
    );
  }

  override saveAssignedClients(id: number, clients: ClientProfile['username'][]): Observable<void> {
    return this.stateService.saveAssignedClients(id, clients).pipe(delay(this.delay));
  }

  override createTrip(request: TripRequest): Observable<Trip> {
    return this.stateService.createTrip(request).pipe(delay(this.delay));
  }

  override updateTrip(request: Partial<TripRequest>): Observable<Trip> {
    return this.stateService.updateTrip(request).pipe(delay(this.delay));
  }

  override deleteTrip(id: number): Observable<void> {
    return this.stateService.deleteTrip(id).pipe(delay(this.delay));
  }

  override getAssignedTrips(username: string): Observable<ClientAssignmentTrip[]> {
    const trips = this.stateService.trips();

    const tripAssignments: ClientAssignmentTrip[] = [];

    for (const assignment of this.stateService.tripAssignments()) {
      if (assignment.username !== username) {
        continue;
      }

      const trip = trips.find(trip => trip.id === assignment.tripId);
      if (trip === undefined) {
        continue;
      }

      tripAssignments.push({
        trip,
        status: assignment.status,
      });
    }

    return of(tripAssignments).pipe(delay(this.delay));
  }

  override saveAssignedTripStatus(username: string, tripId: number, status: TripStatus): Observable<void> {
    return this.stateService.saveAssignedTripStatus(username, tripId, status).pipe(delay(this.delay));
  }
}
