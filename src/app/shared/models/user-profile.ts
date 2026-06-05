import { AdminProfile } from '@shared/models/admin-profile';
import { ClientProfile } from '@shared/models/client-profile';

export type UserProfile = AdminProfile | ClientProfile;
