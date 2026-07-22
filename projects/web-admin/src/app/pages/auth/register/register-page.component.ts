import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatIconModule } from '@angular/material/icon';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { AuthFacade } from 'auth';
import type { AuthRegisterRequest } from 'api-contracts';

@Component({
  selector: 'lex-admin-register-page',
  standalone: true,
  imports: [
    RouterLink,
    FormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatProgressBarModule,
    MatIconModule,
    TranslateModule,
  ],
  templateUrl: './register-page.component.html',
  styleUrl: './register-page.component.scss',
})
export class RegisterPageComponent {
  private readonly authFacade = inject(AuthFacade);
  private readonly router = inject(Router);
  private readonly translate = inject(TranslateService);

  readonly username = signal('');
  readonly email = signal('');
  readonly password = signal('');
  readonly confirmPassword = signal('');
  readonly firstName = signal('');
  readonly lastName = signal('');
  readonly isSubmitting = signal(false);
  readonly errorKey = signal<string | null>(null);
  readonly successKey = signal<string | null>(null);
  readonly hidePassword = signal(true);

  async register(): Promise<void> {
    if (!this.isFormValid()) return;

    this.isSubmitting.set(true);
    this.errorKey.set(null);
    this.successKey.set(null);

    const request: AuthRegisterRequest = {
      username: this.username(),
      email: this.email(),
      password: this.password(),
      firstName: this.firstName(),
      lastName: this.lastName(),
    };

    try {
      await this.authFacade.register(request);
      this.successKey.set('auth.REGISTER_SUCCESS');
      setTimeout(() => {
        this.router.navigate(['/auth/login']);
      }, 2000);
    } catch {
      this.translate.get('errors.GENERIC').subscribe((msg: string) => {
        this.errorKey.set(msg);
      });
    } finally {
      this.isSubmitting.set(false);
    }
  }

  isFormValid(): boolean {
    return (
      this.username().length >= 3 &&
      this.email().includes('@') &&
      this.password().length >= 8 &&
      this.password() === this.confirmPassword() &&
      this.firstName().length > 0 &&
      this.lastName().length > 0
    );
  }
}
