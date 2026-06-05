import { Observable } from 'rxjs';
import { AuthTokens } from '@shared/models/auth-tokens';
import { ClientRequest } from '@shared/models/client-request';
import { ClientProfile } from '@shared/models/client-profile';
import { UserProfile } from '@shared/models/user-profile';

export abstract class UserApiService {
  abstract auth(username: string, password: string): Observable<AuthTokens>;
  abstract getUser(): Observable<UserProfile>;
  abstract createClient(request: ClientRequest): Observable<ClientProfile>;
  abstract updateClient(request: ClientRequest): Observable<ClientProfile>;
  abstract deleteClient(username: string): Observable<void>;
}
