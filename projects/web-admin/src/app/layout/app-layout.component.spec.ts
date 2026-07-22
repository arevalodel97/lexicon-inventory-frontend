import { provideTranslateService } from '@ngx-translate/core';
import { vi } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { BreakpointObserver } from '@angular/cdk/layout';
import { of } from 'rxjs';
import { AppLayoutComponent } from './app-layout.component';
import { AuthFacade } from 'auth';
import { LanguageService } from 'i18n';

describe('AppLayoutComponent', () => {
  let fixture: ComponentFixture<AppLayoutComponent>;
  let component: AppLayoutComponent;

  const mockAuth = {
    currentUser: { username: 'testuser' },
    hasPermission: vi.fn(),
    hasDashboardAccess: vi.fn(),
    logout: vi.fn(),
  };

  const mockLanguage = {
    getCurrentCode: vi.fn().mockReturnValue('es'),
    getAvailableLanguages: vi.fn().mockReturnValue([
      { code: 'es', displayName: 'Español' },
      { code: 'en', displayName: 'English' },
    ]),
    switchLanguage: vi.fn(),
  };

  const mockBreakpoint = {
    observe: vi.fn().mockReturnValue(of({ matches: false })),
  };

  beforeEach(async () => {
    mockAuth.hasPermission.mockReturnValue(true);
    mockAuth.hasDashboardAccess.mockReturnValue(true);

    await TestBed.configureTestingModule({
      imports: [AppLayoutComponent],
      providers: [
        provideTranslateService(),
        provideRouter([]),
      ],
    }).overrideComponent(AppLayoutComponent, {
      set: {
        providers: [
          { provide: AuthFacade, useValue: mockAuth },
          { provide: LanguageService, useValue: mockLanguage },
          { provide: BreakpointObserver, useValue: mockBreakpoint },
        ],
      },
    }).compileComponents();

    fixture = TestBed.createComponent(AppLayoutComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display username', () => {
    expect(component.username).toBe('testuser');
  });

  it('should have correct nav items count', () => {
    expect(component.navigationItems.length).toBe(7);
  });

  it('should filter nav items when user lacks permissions', () => {
    mockAuth.hasPermission.mockReturnValue(false);
    mockAuth.hasDashboardAccess.mockReturnValue(false);
    expect(component.visibleNavItems.length).toBe(0);
  });

  it('should show all nav items when user has permissions', () => {
    expect(component.visibleNavItems.length).toBe(7);
  });

  it('should switch language and update current code', () => {
    component.switchLanguage('en');
    expect(mockLanguage.switchLanguage).toHaveBeenCalledWith('en');
    expect(component.currentLangCode()).toBe('en');
  });

  it('should call authFacade.logout on logout', () => {
    component.logout();
    expect(mockAuth.logout).toHaveBeenCalled();
  });

  it('should observe mobile breakpoint on init', () => {
    expect(mockBreakpoint.observe).toHaveBeenCalledWith('(max-width: 767px)');
    expect(component.isMobile()).toBeFalsy();
  });
});
