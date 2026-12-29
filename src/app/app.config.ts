import { ApplicationConfig, inject, isDevMode, provideAppInitializer } from '@angular/core';
import { PreloadAllModules, provideRouter, TitleStrategy, withInMemoryScrolling, withPreloading } from '@angular/router';
import { IMAGE_LOADER } from '@angular/common';
import { provideHttpClient, withFetch } from '@angular/common/http';
import { routes } from './app.routes';
import { provideServiceWorker } from '@angular/service-worker';
import { SeoTitleStrategy } from './core/services/seo.service';
import { customImageLoader } from './features/landing/about-carousel/about-carousel.component';
import { provideTranslateService } from '@ngx-translate/core';
import { provideTranslateHttpLoader } from '@ngx-translate/http-loader';
import { LanguageService } from './core/services/language.service';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(
      routes,
      // Pages are separate bundles, downloaded in the background once the first one is displayed
      withPreloading(PreloadAllModules),
      // Scroll to the top on navigation, and back to the previous position with the back button
      withInMemoryScrolling({ scrollPositionRestoration: 'enabled' })
    ),
    { provide: TitleStrategy, useExisting: SeoTitleStrategy },
    provideHttpClient(withFetch()),
    {
      provide: IMAGE_LOADER,
      useValue: customImageLoader
    },
    provideTranslateService({
      loader: provideTranslateHttpLoader({
        prefix: './assets/i18n/',
        suffix: '.json'
      }),
      fallbackLang: 'en'
    }),
    // Loads the translations before the first render, so that raw keys never show up
    provideAppInitializer(() => inject(LanguageService).initialize()),
    provideServiceWorker('ngsw-worker.js', {
      enabled: !isDevMode(),
      registrationStrategy: 'registerWhenStable:30000'
    })
  ]
};
