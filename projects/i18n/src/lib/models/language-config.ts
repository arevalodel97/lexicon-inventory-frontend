export interface LanguageDefinition {
  code: string;
  translationPath: string;
  displayName: string;
  flagImagePath: string;
  locale: string;
}

export interface LanguageConfig {
  defaultLanguage: string;
  availableLanguages: LanguageDefinition[];
}
