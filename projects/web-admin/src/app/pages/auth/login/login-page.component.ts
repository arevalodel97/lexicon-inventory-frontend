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
import type { AuthLoginRequest } from 'api-contracts';

@Component({
  selector: 'lex-admin-login-page',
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
  templateUrl: './login-page.component.html',
  styleUrl: './login-page.component.scss',
})
export class LoginPageComponent {
  private readonly authFacade = inject(AuthFacade);
  private readonly router = inject(Router);
  private readonly translate = inject(TranslateService);

  readonly username = signal('');
  readonly password = signal('');
  readonly isSubmitting = signal(false);
  readonly errorKey = signal<string | null>(null);
  readonly hidePassword = signal(true);

  async login(): Promise<void> {
    if (!this.username() || !this.password()) return;

    this.isSubmitting.set(true);
    this.errorKey.set(null);

    const request: AuthLoginRequest = {
      username: this.username(),
      password: this.password(),
    };

    try {
      await this.authFacade.login(request);
      this.router.navigate(['/dashboard']);
    } catch {
      this.translate.get('auth.INVALID_CREDENTIALS').subscribe((msg: string) => {
        this.errorKey.set(msg);
      });
    } finally {
      this.isSubmitting.set(false);
    }
  }
}
