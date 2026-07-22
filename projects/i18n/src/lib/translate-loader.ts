import { HttpClient } from '@angular/common/http';
import { TranslateLoader } from '@ngx-translate/core';
import type { TranslationObject } from '@ngx-translate/core';
import { forkJoin, map, Observable } from 'rxjs';

const NAMESPACES = [
  'auth',
  'categories',
  'common',
  'dashboard',
  'errors',
  'inventory',
  'mobile',
  'navigation',
  'permissions',
  'products',
  'roles',
  'users',
  'validation',
];

export interface MultiTranslateLoaderConfig {
  prefix: string;
  suffix: string;
}

export class MultiTranslateHttpLoader implements TranslateLoader {
  constructor(
    private readonly http: HttpClient,
    private readonly config: MultiTranslateLoaderConfig
  ) {}

  getTranslation(lang: string): Observable<TranslationObject> {
    const requests = NAMESPACES.map((namespace) =>
      this.http.get<TranslationObject>(
        `${this.config.prefix}${lang}/${namespace}${this.config.suffix}`
      )
    );

    return forkJoin(requests).pipe(
      map((results) => {
        const merged: TranslationObject = {};
        NAMESPACES.forEach((namespace, index) => {
          merged[namespace] = results[index];
        });
        return merged;
      })
    );
  }
}

export function MultiTranslateLoaderFactory(
  http: HttpClient,
  config: MultiTranslateLoaderConfig = { prefix: './i18n/', suffix: '.json' }
): MultiTranslateHttpLoader {
  return new MultiTranslateHttpLoader(http, config);
}
