import { Injectable, inject } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { BehaviorSubject, Observable } from 'rxjs';
import type { LanguageDefinition } from '../models/language-config';

@Injectable({ providedIn: 'root' })
export class LanguageService {
  private readonly translate = inject(TranslateService);
  private readonly availableLanguages: LanguageDefinition[] = [
    {
      code: 'es',
      translationPath: 'i18n/es',
      displayName: 'Español',
      flagImagePath: 'assets/flags/es.svg',
      locale: 'es-CO',
    },
    {
      code: 'en',
      translationPath: 'i18n/en',
      displayName: 'English',
      flagImagePath: 'assets/flags/en.svg',
      locale: 'en-US',
    },
  ];

  private readonly currentLanguageSubject = new BehaviorSubject<LanguageDefinition>(
    this.availableLanguages[0]
  );

  readonly currentLanguage$: Observable<LanguageDefinition> =
    this.currentLanguageSubject.asObservable();

  get currentLanguage(): LanguageDefinition {
    return this.currentLanguageSubject.value;
  }

  getAvailableLanguages(): LanguageDefinition[] {
    return this.availableLanguages;
  }

  switchLanguage(languageCode: string): void {
    const language = this.availableLanguages.find((l) => l.code === languageCode);
    if (language) {
      this.translate.use(languageCode);
      this.currentLanguageSubject.next(language);
      document.documentElement.lang = languageCode;
    }
  }

  getCurrentCode(): string {
    return this.translate.currentLang || 'es';
  }
}
