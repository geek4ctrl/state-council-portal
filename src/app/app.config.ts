import {
  APP_INITIALIZER,
  ApplicationConfig,
  inject,
  provideBrowserGlobalErrorListeners
} from '@angular/core';
import { provideHttpClient, withFetch } from '@angular/common/http';
import { provideRouter, withInMemoryScrolling } from '@angular/router';

import { routes } from './app.routes';
import { I18nService } from './i18n/i18n.service';

const initI18n = () => {
  const i18n = inject(I18nService);
  return () => i18n.init();
};

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(
      routes,
      withInMemoryScrolling({
        scrollPositionRestoration: 'top',
        anchorScrolling: 'enabled'
      })
    ),
    // fetch() lets requests choose a cache mode (used for translation files)
    provideHttpClient(withFetch()),
    {
      provide: APP_INITIALIZER,
      multi: true,
      useFactory: initI18n
    }
  ]
};
