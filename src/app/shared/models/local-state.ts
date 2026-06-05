import { AuthCredentials } from '@shared/models/auth-credentials';
import { AdminProfile } from '@shared/models/admin-profile';
import { ClientProfile } from '@shared/models/client-profile';
import { Trip } from '@shared/models/trip';
import { TripAssignment } from '@shared/models/trip-assignment';

export interface LocalState {
  admins: Array<AdminProfile & AuthCredentials>;
  clients: Array<ClientProfile & AuthCredentials>;
  trips: Trip[];
  tripAssignments: TripAssignment[];
}
