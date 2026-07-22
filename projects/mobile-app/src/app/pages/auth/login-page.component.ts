import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { IonContent, IonItem, IonInput, IonButton, IonIcon, IonSpinner, IonText } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { personOutline, lockClosedOutline, eyeOffOutline, eyeOutline, logInOutline } from 'ionicons/icons';
import { TranslateModule } from '@ngx-translate/core';
import { AuthFacade } from 'auth';
import type { AuthLoginRequest } from 'api-contracts';

@Component({
  selector: 'lex-mobile-login-page',
  standalone: true,
  imports: [FormsModule, IonContent, IonItem, IonInput, IonButton, IonIcon, IonSpinner, IonText, TranslateModule],
  templateUrl: './login-page.component.html',
  styleUrl: './login-page.component.scss',
})
export class LoginPageComponent {
  private readonly authFacade = inject(AuthFacade);
  private readonly router = inject(Router);

  readonly username = signal('');
  readonly password = signal('');
  readonly isSubmitting = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly showPassword = signal(false);

  constructor() {
    addIcons({ personOutline, lockClosedOutline, eyeOffOutline, eyeOutline, logInOutline });
  }

  async login(): Promise<void> {
    if (!this.username() || !this.password()) return;
    this.isSubmitting.set(true);
    this.errorMessage.set(null);
    try {
      const req: AuthLoginRequest = { username: this.username(), password: this.password() };
      await this.authFacade.login(req);
      this.router.navigate(['/home']);
    } catch {
      this.errorMessage.set('auth.INVALID_CREDENTIALS');
    } finally {
      this.isSubmitting.set(false);
    }
  }
}
