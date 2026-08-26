import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { calculate, checkHealth, ApiError } from '../services/api';

describe('API Client Service', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('successfully makes calculation request and parses response', async () => {
    const mockResponse = {
      operation: 'add',
      a: 10,
      b: 20,
      result: 30,
      formatted: '10 + 20 = 30',
      timestamp: '2026-08-25T22:30:00Z',
    };

    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      json: async () => mockResponse,
    }));

    const result = await calculate({ operation: 'add', a: 10, b: 20 });
    expect(result).toEqual(mockResponse);
  });

  it('throws ApiError on HTTP error status with JSON body', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: false,
      status: 400,
      json: async () => ({
        error: 'division by zero is undefined',
        code: 'DIV_BY_ZERO',
        details: 'b cannot be 0',
      }),
    }));

    await expect(calculate({ operation: 'divide', a: 10, b: 0 })).rejects.toThrow(
      'division by zero is undefined'
    );
  });

  it('throws ApiError on HTTP error status without JSON body', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: false,
      status: 502,
      statusText: 'Bad Gateway',
      json: async () => {
        throw new Error('Not JSON');
      },
    }));

    await expect(calculate({ operation: 'add', a: 1, b: 2 })).rejects.toThrow(
      'HTTP Error 502: Bad Gateway'
    );
  });

  it('throws ApiError with NETWORK_ERROR on fetch failure', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('Failed to fetch')));

    await expect(calculate({ operation: 'add', a: 1, b: 2 })).rejects.toThrow(
      'Failed to fetch'
    );
  });

  it('checkHealth returns true when response is ok', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true }));
    const healthy = await checkHealth();
    expect(healthy).toBe(true);
  });

  it('checkHealth returns false on error', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('Network down')));
    const healthy = await checkHealth();
    expect(healthy).toBe(false);
  });
});
