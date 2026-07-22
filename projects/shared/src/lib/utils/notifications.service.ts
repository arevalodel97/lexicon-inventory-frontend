import { Injectable, inject } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { TranslateService } from '@ngx-translate/core';
import { mapHttpError } from './error-mapper';

@Injectable({ providedIn: 'root' })
export class NotificationsService {
  private readonly snackBar = inject(MatSnackBar);
  private readonly translate = inject(TranslateService);

  success(key: string, interpolateParams?: Record<string, unknown>): void {
    this.translate.get(key, interpolateParams).subscribe((msg) => {
      this.snackBar.open(msg, undefined, {
        duration: 3000,
        panelClass: ['snackbar-success'],
        horizontalPosition: 'end',
        verticalPosition: 'top',
      });
    });
  }

  error(key: string, interpolateParams?: Record<string, unknown>): void {
    this.translate.get(key, interpolateParams).subscribe((msg) => {
      this.snackBar.open(msg, undefined, {
        duration: 5000,
        panelClass: ['snackbar-error'],
        horizontalPosition: 'end',
        verticalPosition: 'top',
      });
    });
  }

  warn(key: string, interpolateParams?: Record<string, unknown>): void {
    this.translate.get(key, interpolateParams).subscribe((msg) => {
      this.snackBar.open(msg, undefined, {
        duration: 4000,
        panelClass: ['snackbar-warning'],
        horizontalPosition: 'end',
        verticalPosition: 'top',
      });
    });
  }

  httpError(status: number, body?: unknown): void {
    const mapped = mapHttpError(status, body);
    this.translate.get(mapped.i18nKey).subscribe((msg) => {
      this.snackBar.open(msg, undefined, {
        duration: 5000,
        panelClass: ['snackbar-error'],
        horizontalPosition: 'end',
        verticalPosition: 'top',
      });
    });
  }
}
