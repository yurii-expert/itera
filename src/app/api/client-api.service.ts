import { Observable } from 'rxjs';
import { ClientProfile } from '@shared/models/client-profile';
import { ClientRequest } from '@shared/models/client-request';

export abstract class ClientApiService {
  abstract getClients(): Observable<ClientProfile[]>;
  abstract getClient(username: string): Observable<ClientProfile>;
  abstract createClient(request: ClientRequest): Observable<ClientProfile>;
  abstract updateClient(request: Partial<ClientRequest>): Observable<ClientProfile>;
  abstract deleteClient(username: string): Observable<void>;
}
