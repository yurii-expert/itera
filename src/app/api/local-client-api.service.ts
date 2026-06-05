import { ClientApiService } from '@api/client-api.service';
import { inject, Injectable } from '@angular/core';
import { delay, Observable, of } from 'rxjs';
import { LocalStateService } from '@shared/services/local-state.service';
import { ClientProfile } from '@shared/models/client-profile';
import { ClientRequest } from '@shared/models/client-request';

@Injectable()
export class LocalClientApiService extends ClientApiService {
  private readonly stateService = inject(LocalStateService);

  private readonly delay = this.stateService.apiDelay;

  override getClients(): Observable<ClientProfile[]> {
    return of(this.stateService.clients()).pipe(delay(this.delay));
  }

  override getClient(username: string): Observable<ClientProfile> {
    return this.stateService.getClient(username).pipe(delay(this.delay));
  }

  override createClient(request: ClientRequest): Observable<ClientProfile> {
    return this.stateService.createClient(request).pipe(delay(this.delay));
  }

  override updateClient(request: Partial<ClientRequest>): Observable<ClientProfile> {
    return this.stateService.updateClient(request).pipe(delay(this.delay));
  }

  override deleteClient(username: string): Observable<void> {
    return this.stateService.deleteClient(username).pipe(delay(this.delay));
  }
}
