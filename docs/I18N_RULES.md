# I18N Rules

## Structure
```
i18n/
  languages.config.json
  es/
    common.json       # Shared labels (Save, Cancel, etc.)
    auth.json         # Login, register, password change
    users.json        # User management labels
    roles.json        # Role management labels
    permissions.json  # Permission labels
    categories.json   # Category management labels
    products.json     # Product management labels
    inventory.json    # Inventory/movement labels
    dashboard.json    # Dashboard widgets/alerts
    navigation.json   # Menu items, breadcrumbs
    validation.json   # Form validation messages
    errors.json       # Error messages
    mobile.json       # Mobile-specific labels
  en/
    (same structure as es/)
```

## Rules
1. **No hardcoded text in templates** — Always use `{{ 'key' | translate }}` or `translate.instant('key')`
2. **Both languages must be complete** — If you add a key to `es/`, add it to `en/`
3. **Key naming:** UPPER_SNAKE_CASE, domain-prefixed where ambiguous
4. **Interpolation:** `{{ 'key' | translate:{ param: value } }}`
5. **Plurals:** Use ngx-translate plural support with `{{}}` in values
6. **No concatenation** — Don't build messages from parts; use full keys

## Adding a New Translation Key
```json
// i18n/es/products.json
{ "CREATE_PRODUCT_TITLE": "Crear Producto" }

// i18n/en/products.json
{ "CREATE_PRODUCT_TITLE": "Create Product" }
```

## Language Switching
- Header contains language selector
- `LanguageService.switchLanguage('en' | 'es')` switches immediately
- Persist preference in localStorage via service
