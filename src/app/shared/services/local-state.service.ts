import { computed, Service, signal } from '@angular/core';
import { LocalState } from '@shared/models/local-state';
import { ClientRequest } from '@shared/models/client-request';
import { ClientProfile } from '@shared/models/client-profile';
import { Observable, of, throwError } from 'rxjs';
import { ErrorResponse } from '@shared/models/error-response';
import { AuthCredentials } from '@shared/models/auth-credentials';
import { localStorageKey } from '@shared/consts/local-storage-key';
import { Trip } from '@shared/models/trip';
import { TripRequest } from '@shared/models/trip-request';
import { TripAssignment } from '@shared/models/trip-assignment';
import { TripStatus } from '@shared/models/trip-status';

@Service()
export class LocalStateService {
  private readonly storage = localStorage;

  readonly apiDelay = 1500; // ms

  private readonly state = signal<LocalState>(this.getState());

  readonly admins = computed(() => {
    return this.state().admins;
  });

  readonly clients = computed(() => {
    return this.state().clients;
  });

  readonly trips = computed(() => {
    return this.state().trips;
  });

  readonly tripAssignments = computed(() => {
    return this.state().tripAssignments;
  });

  getClient(username: string): Observable<ClientProfile> {
    let state = { ...this.state() };
    const client = state.clients.find(client => client.username === username);

    if (client === undefined) {
      return throwError((): ErrorResponse => ({ messages: ['The client does not exist'] }));
    }

    return of(client);
  }

  createClient(request: ClientRequest): Observable<ClientProfile> {
    let state = { ...this.state() };
    const existClient = state.clients.some(client => client.username === request.username);

    if (existClient) {
      return throwError((): ErrorResponse => ({ messages: ['The client already exists'] }));
    }

    const client: ClientProfile & AuthCredentials = {
      usertype: 'client',
      username: request.username,
      password: request.password,
      country: request.country,
      name: request.name,
    };

    state.clients = [...state.clients, client];

    this.state.set(state);
    this.saveState(state);

    return of(client);
  }

  updateClient(request: Partial<ClientRequest>): Observable<ClientProfile> {
    let state = { ...this.state() };
    const client = state.clients.find(client => client.username === request.username);

    if (client === undefined) {
      return throwError((): ErrorResponse => ({ messages: ['The client does not exist'] }));
    }

    state.clients.splice(state.clients.indexOf(client), 1, {
      usertype: 'client',
      username: client.username,
      name: request.name || client.name,
      country: request.country || client.country,
      password: request.password || client.password,
    });

    state.clients = [...state.clients];

    this.state.set(state);
    this.saveState(state);

    return of(client);
  }

  deleteClient(username: string): Observable<void> {
    let state = { ...this.state() };
    const client = state.clients.find(client => client.username === username);

    if (client === undefined) {
      return throwError((): ErrorResponse => ({ messages: ['The client does not exist'] }));
    }

    state.clients = state.clients.filter(client => client.username !== username);
    state.tripAssignments = state.tripAssignments.filter(assignment => assignment.username !== username);

    this.state.set(state);
    this.saveState(state);

    return of(undefined);
  }

  getTrip(id: number): Observable<Trip> {
    let state = { ...this.state() };

    const trip = state.trips.find(trip => trip.id === id);
    if (trip === undefined) {
      return throwError((): ErrorResponse => ({ messages: ['The trip does not exist'] }));
    }

    return of(trip);
  }

  createTrip(request: TripRequest): Observable<Trip> {
    let state = { ...this.state() };

    const trip: Trip = {
      id: Math.max(...this.trips().map(trip => trip.id)) + 1,
      name: request.name,
      date: request.date,
      destination: request.destination,
    };

    state.trips = [...state.trips, trip];

    this.state.set(state);
    this.saveState(state);

    return of(trip);
  }

  updateTrip(request: Partial<TripRequest>): Observable<Trip> {
    let state = { ...this.state() };

    const trip = state.trips.find(trip => trip.id === request.id);
    if (trip === undefined) {
      return throwError((): ErrorResponse => ({ messages: ['The trip does not exist'] }));
    }

    state.trips.splice(state.trips.indexOf(trip), 1, {
      id: trip.id,
      name: request.name ?? trip.name,
      date: request.date ?? trip.date,
      destination: request.destination ?? trip.destination,
    });

    state.trips = [...state.trips];

    this.state.set(state);
    this.saveState(state);

    return of(trip);
  }

  deleteTrip(id: number): Observable<void> {
    let state = { ...this.state() };

    const isExist = state.trips.some(trip => trip.id === id);
    if (isExist === undefined) {
      return throwError((): ErrorResponse => ({ messages: ['The trip does not exist'] }));
    }

    state.trips = state.trips.filter(trip => trip.id !== id);
    state.tripAssignments = state.tripAssignments.filter(assignment => assignment.tripId !== id);

    this.state.set(state);
    this.saveState(state);

    return of(undefined);
  }

  saveAssignedClients(id: number, clients: ClientProfile['username'][]): Observable<void> {
    let state = { ...this.state() };

    const trip = state.trips.find(trip => trip.id === trip.id);
    if (trip === undefined) {
      return throwError((): ErrorResponse => ({ messages: ['The trip does not exist'] }));
    }

    const assignedClients: TripAssignment[] = clients.map(username => {
      const existAssignment = state.tripAssignments.find(
        assignment => assignment.tripId === id && assignment.username === username,
      );

      return {
        tripId: id,
        username,
        status: existAssignment?.status ?? TripStatus.Booked,
      };
    });

    state.tripAssignments = state.tripAssignments.filter(assignment => assignment.tripId !== id);
    state.tripAssignments.push(...assignedClients);

    this.state.set(state);
    this.saveState(state);

    return of(undefined);
  }

  saveAssignedTripStatus(username: string, tripId: number, status: TripStatus): Observable<void> {
    let state = { ...this.state() };

    const tripAssignment = state.tripAssignments.find(
      assignment => assignment.username === username && assignment.tripId === tripId,
    );
    if (tripAssignment === undefined) {
      return throwError((): ErrorResponse => ({ messages: ['The trip does not exist'] }));
    }

    tripAssignment.status = status;

    state.tripAssignments.splice(state.tripAssignments.indexOf(tripAssignment), 1, {
      ...tripAssignment,
    });
    state.tripAssignments = [...state.tripAssignments];

    this.state.set(state);
    this.saveState(state);

    return of(undefined);
  }

  private getState(): LocalState {
    const data = this.storage.getItem(localStorageKey);
    if (data != null) {
      return JSON.parse(data) satisfies LocalState;
    }

    const state = this.getInitialState();

    this.saveState(state);

    return state;
  }

  private saveState(state: LocalState): void {
    this.storage.setItem(localStorageKey, JSON.stringify(state));
  }

  private getInitialState(): LocalState {
    return {
      admins: [
        {
          usertype: 'admin',
          username: 'admin',
          password: 'admin',
          name: 'Administrator',
        },
        {
          usertype: 'admin',
          username: 'superadmin',
          password: 'admin',
          name: 'Super Admin',
        },
      ],
      clients: [
        {
          usertype: 'client',
          username: 'tucano',
          password: 'pass',
          name: 'Lily Tucano',
          country: 'Brazil',
        },
        {
          usertype: 'client',
          username: 'mastername',
          password: 'masterpassword',
          name: 'John',
          country: 'USA',
        },
        {
          usertype: 'client',
          username: 'client2',
          password: 'client2password',
          name: 'Klaus',
          country: 'Germany',
        },
      ],
      trips: [
        {
          id: 1,
          name: 'Cruise',
          date: '2026-05-30T00:00:00.000Z',
          destination: 'Germany',
        },
        {
          id: 2,
          name: 'Mountain Tour',
          date: '2026-07-21T00:00:00.000Z',
          destination: 'Switzerland',
        },
        {
          id: 3,
          name: 'Beach Holiday',
          date: '2026-08-12T00:00:00.000Z',
          destination: 'Spain',
        },
        {
          id: 4,
          name: 'City Break',
          date: '2026-09-05T00:00:00.000Z',
          destination: 'France',
        },
        {
          id: 5,
          name: 'Safari Adventure',
          date: '2026-10-18T00:00:00.000Z',
          destination: 'Kenya',
        },
      ],
      tripAssignments: [],
    };
  }
}
