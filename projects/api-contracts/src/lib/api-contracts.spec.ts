import { describe, it, expect } from 'vitest';
import { API_BASE_URL, API_PREFIX, WS_ENDPOINT } from './api-contracts';

describe('ApiContracts', () => {
  it('should export API_BASE_URL', () => {
    expect(API_BASE_URL).toBe('http://localhost:8080');
  });

  it('should export API_PREFIX', () => {
    expect(API_PREFIX).toBe('/api/v1');
  });

  it('should export WS_ENDPOINT', () => {
    expect(WS_ENDPOINT).toBe('/ws');
  });
});
