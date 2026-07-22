import { provideTranslateService } from '@ngx-translate/core';
import { vi } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { provideRouter } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { of } from 'rxjs';
import { LoginPageComponent } from './login-page.component';
import { AuthFacade } from 'auth';

describe('LoginPageComponent', () => {
  let fixture: ComponentFixture<LoginPageComponent>;
  let component: LoginPageComponent;

  const mockAuth = {
    login: vi.fn(),
  };

  const mockRouter = {
    navigate: vi.fn(),
  };

  const mockTranslate = {
    get: vi.fn().mockReturnValue(of('Invalid credentials')),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LoginPageComponent],
      providers: [
        provideTranslateService(),
        provideRouter([]),
      ],
    }).overrideComponent(LoginPageComponent, {
      set: {
        providers: [
          { provide: AuthFacade, useValue: mockAuth },
          { provide: Router, useValue: mockRouter },
          { provide: TranslateService, useValue: mockTranslate },
        ],
      },
    }).compileComponents();

    fixture = TestBed.createComponent(LoginPageComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should not login with empty username', async () => {
    component.username.set('');
    component.password.set('password123');
    await component.login();
    expect(mockAuth.login).not.toHaveBeenCalled();
  });

  it('should not login with empty password', async () => {
    component.username.set('testuser');
    component.password.set('');
    await component.login();
    expect(mockAuth.login).not.toHaveBeenCalled();
  });

  it('should login successfully and navigate to dashboard', async () => {
    mockAuth.login.mockResolvedValue({});
    component.username.set('testuser');
    component.password.set('password123');
    await component.login();
    expect(mockAuth.login).toHaveBeenCalledWith({
      username: 'testuser',
      password: 'password123',
    });
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/dashboard']);
  });

  it('should handle login failure and set error key', async () => {
    mockAuth.login.mockRejectedValue(new Error('Invalid'));
    component.username.set('testuser');
    component.password.set('wrong');
    await component.login();
    expect(component.errorKey()).toBe('Invalid credentials');
  });

  it('should toggle hidePassword', () => {
    expect(component.hidePassword()).toBeTruthy();
    component.hidePassword.set(false);
    expect(component.hidePassword()).toBeFalsy();
  });
});
