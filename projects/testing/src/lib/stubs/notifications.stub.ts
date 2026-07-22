import { Injectable } from '@angular/core';

@Injectable()
export class NotificationsServiceStub {
  success(_key: string, _interpolateParams?: Record<string, unknown>): void {}
  error(_key: string, _interpolateParams?: Record<string, unknown>): void {}
  warn(_key: string, _interpolateParams?: Record<string, unknown>): void {}
  httpError(_status: number, _body?: unknown): void {}
}
