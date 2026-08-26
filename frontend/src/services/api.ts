import { CalculationRequest, CalculationResponse, ApiErrorResponse } from '../types/calculator';

const API_BASE_URL = import.meta.env.VITE_API_URL 
  ? `${import.meta.env.VITE_API_URL}/api/v1` 
  : '/api/v1';

export class ApiError extends Error {
  code: string;
  details?: string;
  status?: number;

  constructor(message: string, code: string = 'UNKNOWN_ERROR', details?: string, status?: number) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.details = details;
    this.status = status;
  }
}

/**
 * Dispatches a calculation request to the Go backend microservice.
 * @spec CALC-FE-009, CALC-FE-010
 */
export async function calculate(request: CalculationRequest): Promise<CalculationResponse> {
  try {
    const response = await fetch(`${API_BASE_URL}/calculate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(request),
      signal: AbortSignal.timeout(10000),
    });

    if (!response.ok) {
      let errorData: ApiErrorResponse;
      try {
        errorData = await response.json();
      } catch {
        throw new ApiError(`HTTP Error ${response.status}: ${response.statusText}`, 'HTTP_ERROR', undefined, response.status);
      }
      throw new ApiError(errorData.error || 'Calculation failed', errorData.code, errorData.details, response.status);
    }

    return await response.json();
  } catch (err: unknown) {
    if (err instanceof ApiError) {
      throw err;
    }
    const message = err instanceof Error ? err.message : 'Unable to connect to calculation service';
    throw new ApiError(message, 'NETWORK_ERROR');
  }
}

/**
 * Checks if the backend service is healthy and reachable.
 */
export async function checkHealth(): Promise<boolean> {
  try {
    const response = await fetch(`${API_BASE_URL}/health`, {
      signal: AbortSignal.timeout(10000),
    });
    return response.ok;
  } catch {
    return false;
  }
}
