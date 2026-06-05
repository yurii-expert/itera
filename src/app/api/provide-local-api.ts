import { Provider } from '@angular/core';
import { UserApiService } from '@api/user-api.service';
import { LocalUserApiService } from '@api/local-user-api.service';
import { ClientApiService } from '@api/client-api.service';
import { LocalClientApiService } from '@api/local-client-api.service';
import { TripApiService } from '@api/trip-api.service';
import { LocalTripApiService } from '@api/local-trip-api.service';

export function provideLocalApi(): Provider[] {
  return [
    {
      provide: UserApiService,
      useClass: LocalUserApiService,
    },
    {
      provide: ClientApiService,
      useClass: LocalClientApiService,
    },
    {
      provide: TripApiService,
      useClass: LocalTripApiService,
    },
  ];
}
