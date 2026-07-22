import { provideTranslateService } from '@ngx-translate/core';
import { vi } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { provideRouter } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { of } from 'rxjs';
import { RegisterPageComponent } from './register-page.component';
import { AuthFacade } from 'auth';

describe('RegisterPageComponent', () => {
  let fixture: ComponentFixture<RegisterPageComponent>;
  let component: RegisterPageComponent;

  const mockAuth = {
    register: vi.fn(),
  };

  const mockRouter = {
    navigate: vi.fn(),
  };

  const mockTranslate = {
    get: vi.fn().mockReturnValue(of('generic error')),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RegisterPageComponent],
      providers: [
        provideTranslateService(),
        provideRouter([]),
      ],
    }).overrideComponent(RegisterPageComponent, {
      set: {
        providers: [
          { provide: AuthFacade, useValue: mockAuth },
          { provide: Router, useValue: mockRouter },
          { provide: TranslateService, useValue: mockTranslate },
        ],
      },
    }).compileComponents();

    fixture = TestBed.createComponent(RegisterPageComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should reject form with all empty fields', () => {
    component.username.set('');
    component.email.set('');
    component.password.set('');
    component.confirmPassword.set('');
    component.firstName.set('');
    component.lastName.set('');
    expect(component.isFormValid()).toBeFalsy();
  });

  it('should reject password mismatch', () => {
    component.username.set('validuser');
    component.email.set('test@example.com');
    component.password.set('password123');
    component.confirmPassword.set('different');
    component.firstName.set('John');
    component.lastName.set('Doe');
    expect(component.isFormValid()).toBeFalsy();
  });

  it('should reject short username', () => {
    component.username.set('ab');
    component.email.set('test@example.com');
    component.password.set('password123');
    component.confirmPassword.set('password123');
    component.firstName.set('John');
    component.lastName.set('Doe');
    expect(component.isFormValid()).toBeFalsy();
  });

  it('should reject short password', () => {
    component.username.set('validuser');
    component.email.set('test@example.com');
    component.password.set('short');
    component.confirmPassword.set('short');
    component.firstName.set('John');
    component.lastName.set('Doe');
    expect(component.isFormValid()).toBeFalsy();
  });

  it('should reject missing email', () => {
    component.username.set('validuser');
    component.email.set('noat');
    component.password.set('password123');
    component.confirmPassword.set('password123');
    component.firstName.set('John');
    component.lastName.set('Doe');
    expect(component.isFormValid()).toBeFalsy();
  });

  it('should accept valid form', () => {
    component.username.set('validuser');
    component.email.set('test@example.com');
    component.password.set('password123');
    component.confirmPassword.set('password123');
    component.firstName.set('John');
    component.lastName.set('Doe');
    expect(component.isFormValid()).toBeTruthy();
  });

  it('should register successfully and set success key', async () => {
    mockAuth.register.mockResolvedValue(undefined);
    component.username.set('validuser');
    component.email.set('test@example.com');
    component.password.set('password123');
    component.confirmPassword.set('password123');
    component.firstName.set('John');
    component.lastName.set('Doe');
    await component.register();
    expect(mockAuth.register).toHaveBeenCalledWith({
      username: 'validuser',
      email: 'test@example.com',
      password: 'password123',
      firstName: 'John',
      lastName: 'Doe',
    });
    expect(component.successKey()).toBe('auth.REGISTER_SUCCESS');
  });

  it('should handle register failure and set error key', async () => {
    mockAuth.register.mockRejectedValue(new Error('Failed'));
    component.username.set('validuser');
    component.email.set('test@example.com');
    component.password.set('password123');
    component.confirmPassword.set('password123');
    component.firstName.set('John');
    component.lastName.set('Doe');
    await component.register();
    expect(component.errorKey()).toBe('generic error');
  });

  it('should track isSubmitting state', async () => {
    let resolveRegister!: (value: unknown) => void;
    const registerPromise = new Promise((resolve) => {
      resolveRegister = resolve;
    });
    mockAuth.register.mockReturnValue(registerPromise);

    component.username.set('validuser');
    component.email.set('test@example.com');
    component.password.set('password123');
    component.confirmPassword.set('password123');
    component.firstName.set('John');
    component.lastName.set('Doe');

    const result = component.register();
    expect(component.isSubmitting()).toBeTruthy();

    resolveRegister(undefined);
    await result;
    expect(component.isSubmitting()).toBeFalsy();
  });
});
