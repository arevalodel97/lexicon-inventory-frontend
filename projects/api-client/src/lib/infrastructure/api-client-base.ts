import { HttpClient } from '@angular/common/http';

const API_BASE = 'http://localhost:8080/api/v1';

export abstract class ApiClientBase {
  protected readonly baseUrl: string;

  constructor(protected readonly http: HttpClient, path: string) {
    this.baseUrl = `${API_BASE}${path}`;
  }

  protected buildUrl(path?: string): string {
    return path ? `${this.baseUrl}/${path}` : this.baseUrl;
  }

  protected encodeParams(params: Record<string, string | number | boolean | undefined | null>): Record<string, string> {
    const encoded: Record<string, string> = {};
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== null && value !== '') {
        encoded[key] = String(value);
      }
    }
    return encoded;
  }
}
