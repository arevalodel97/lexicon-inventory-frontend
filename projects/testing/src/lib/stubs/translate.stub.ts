import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';

@Injectable()
export class TranslateServiceStub {
  get(key: string | string[]): Observable<string | Record<string, string>> {
    if (Array.isArray(key)) {
      const result: Record<string, string> = {};
      for (const k of key) {
        result[k] = k;
      }
      return of(result);
    }
    return of(key);
  }

  instant(key: string): string {
    return key;
  }

  use(_lang: string): Observable<Record<string, unknown>> {
    return of({});
  }

  setDefaultLang(_lang: string): void {}

  get currentLang(): string {
    return 'es';
  }
}

@Injectable()
export class TranslateLoaderStub {
  getTranslation(): Observable<Record<string, unknown>> {
    return of({});
  }
}
