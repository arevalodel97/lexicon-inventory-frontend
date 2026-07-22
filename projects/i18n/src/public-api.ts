export { I18nRootModule, I18nModule } from './lib/i18n.module';
export { LanguageService } from './lib/services/language.service';
export { provideMultiTranslateLoader } from './lib/services/translate-loader.factory';
export { MultiTranslateHttpLoader, MultiTranslateLoaderFactory } from './lib/translate-loader';
export type { MultiTranslateLoaderConfig } from './lib/translate-loader';
export * from './lib/models/language-config';
