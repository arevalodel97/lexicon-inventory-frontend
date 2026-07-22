import type { Provider } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { TranslateLoader } from '@ngx-translate/core';
import { MultiTranslateHttpLoader } from '../translate-loader';

export function provideMultiTranslateLoader(): Provider {
  return {
    provide: TranslateLoader,
    useFactory: (http: HttpClient) =>
      new MultiTranslateHttpLoader(http, { prefix: './i18n/', suffix: '.json' }),
    deps: [HttpClient],
  };
}
