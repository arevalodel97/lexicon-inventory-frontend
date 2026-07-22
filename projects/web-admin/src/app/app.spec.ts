import { provideTranslateService } from '@ngx-translate/core';
import { vi } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';
import { AppComponent } from './app';
import { LanguageService } from 'i18n';

describe('AppComponent', () => {
  let fixture: ComponentFixture<AppComponent>;
  let app: AppComponent;
  let translate: TranslateService;

  const mockLanguageService = {
    getCurrentCode: vi.fn().mockReturnValue('es'),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [
        provideTranslateService(),
        { provide: LanguageService, useValue: mockLanguageService },
      ],
    }).compileComponents();

    translate = TestBed.inject(TranslateService);
  });

  it('should create the app', () => {
    fixture = TestBed.createComponent(AppComponent);
    app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should set default language on init', () => {
    const setDefaultLangSpy = vi.spyOn(translate, 'setDefaultLang');
    const useSpy = vi.spyOn(translate, 'use');

    fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();

    expect(setDefaultLangSpy).toHaveBeenCalledWith('es');
    expect(useSpy).toHaveBeenCalledWith('es');
  });
});
