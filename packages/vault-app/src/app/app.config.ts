import { type ApplicationConfig } from '@angular/core';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { authInterceptor } from './interceptors/auth.interceptor';

// provideRouter is intentionally absent — vault-app has no internal routes and
// is embedded inside the React shell which owns all routing. Even provideRouter([])
// initialises Angular Router's PlatformLocation service, which throws
// "Search engine null is not supported" when bootstrapped as a Module Federation remote.
export const appConfig: ApplicationConfig = {
  providers: [
    provideHttpClient(withInterceptors([authInterceptor])),
  ],
};
