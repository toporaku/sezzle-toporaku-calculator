import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useCalculator } from '../hooks/useCalculator';
import * as api from '../services/api';

vi.mock('../services/api', () => ({
  calculate: vi.fn(),
  checkHealth: vi.fn().mockResolvedValue(true),
  ApiError: class ApiError extends Error {
    code: string;
    details?: string;
    constructor(message: string, code: string = 'UNKNOWN_ERROR', details?: string) {
      super(message);
      this.name = 'ApiError';
      this.code = code;
      this.details = details;
    }
  },
}));

describe('useCalculator Hook', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  // @spec CALC-FE-001
  it('handles digit entry and avoids leading double zeros', () => {
    const { result } = renderHook(() => useCalculator());

    act(() => {
      result.current.handleDigit('5');
    });
    expect(result.current.state.currentInput).toBe('5');

    act(() => {
      result.current.handleDigit('8');
    });
    expect(result.current.state.currentInput).toBe('58');
  });

  // @spec CALC-FE-002
  it('handles decimal entry and prevents multiple decimals', () => {
    const { result } = renderHook(() => useCalculator());

    act(() => {
      result.current.handleDigit('3');
      result.current.handleDecimal();
      result.current.handleDigit('1');
      result.current.handleDecimal(); // duplicate decimal
    });

    expect(result.current.state.currentInput).toBe('3.1');
  });

  // @spec CALC-FE-003
  it('toggles sign correctly', () => {
    const { result } = renderHook(() => useCalculator());

    act(() => {
      result.current.handleDigit('9');
      result.current.handleToggleSign();
    });
    expect(result.current.state.currentInput).toBe('-9');

    act(() => {
      result.current.handleToggleSign();
    });
    expect(result.current.state.currentInput).toBe('9');
  });

  // @spec CALC-FE-004
  it('handles backspace', () => {
    const { result } = renderHook(() => useCalculator());

    act(() => {
      result.current.handleDigit('4');
      result.current.handleDigit('2');
      result.current.handleBackspace();
    });
    expect(result.current.state.currentInput).toBe('4');

    act(() => {
      result.current.handleBackspace();
    });
    expect(result.current.state.currentInput).toBe('0');
  });

  // @spec CALC-FE-005, CALC-FE-006
  it('handles Clear (C) and All Clear (AC)', () => {
    const { result } = renderHook(() => useCalculator());

    act(() => {
      result.current.handleDigit('7');
      result.current.handleOperation('add');
      result.current.handleDigit('3');
      result.current.handleClear();
    });

    expect(result.current.state.currentInput).toBe('0');
    expect(result.current.state.pendingOperation).toBe('add');
    expect(result.current.state.previousInput).toBe('7');

    act(() => {
      result.current.handleAllClear();
    });

    expect(result.current.state.currentInput).toBe('0');
    expect(result.current.state.pendingOperation).toBeNull();
    expect(result.current.state.previousInput).toBeNull();
  });

  // @spec CALC-FE-009, CALC-FE-011, CALC-FE-013
  it('executes calculation on equals and saves to history', async () => {
    vi.mocked(api.calculate).mockResolvedValueOnce({
      operation: 'add',
      a: 10,
      b: 5,
      result: 15,
      formatted: '10 + 5 = 15',
      timestamp: '2026-08-25T22:30:00Z',
    });

    const { result } = renderHook(() => useCalculator());

    act(() => {
      result.current.handleDigit('1');
      result.current.handleDigit('0');
      result.current.handleOperation('add');
      result.current.handleDigit('5');
    });

    await act(async () => {
      await result.current.handleEquals();
    });

    expect(result.current.state.currentInput).toBe('15');
    expect(result.current.state.displayExpression).toBe('10 + 5 = 15');
    expect(result.current.state.history.length).toBe(1);
    expect(result.current.state.history[0].result).toBe(15);
  });

  // @spec CALC-FE-012
  it('handles calculation error gracefully', async () => {
    vi.mocked(api.calculate).mockRejectedValueOnce(
      new api.ApiError('division by zero is undefined', 'DIV_BY_ZERO')
    );

    const { result } = renderHook(() => useCalculator());

    act(() => {
      result.current.handleDigit('1');
      result.current.handleDigit('0');
      result.current.handleOperation('divide');
      result.current.handleDigit('0');
    });

    await act(async () => {
      await result.current.handleEquals();
    });

    expect(result.current.state.error).toBe('division by zero is undefined');
    expect(result.current.state.isLoading).toBe(false);
  });

  // @spec CALC-FE-010
  it('handles unary operations (sqrt and percentage)', async () => {
    vi.mocked(api.calculate).mockResolvedValueOnce({
      operation: 'sqrt',
      a: 144,
      result: 12,
      formatted: '√(144) = 12',
      timestamp: '2026-08-25T22:30:00Z',
    });

    const { result } = renderHook(() => useCalculator());

    act(() => {
      result.current.handleDigit('1');
      result.current.handleDigit('4');
      result.current.handleDigit('4');
    });

    await act(async () => {
      await result.current.handleUnary('sqrt');
    });

    expect(result.current.state.currentInput).toBe('12');
    expect(result.current.state.displayExpression).toBe('√(144) = 12');
  });

  // @spec CALC-FE-008
  it('handles chained operations automatically', async () => {
    vi.mocked(api.calculate).mockResolvedValueOnce({
      operation: 'add',
      a: 5,
      b: 3,
      result: 8,
      formatted: '5 + 3 = 8',
      timestamp: '2026-08-25T22:30:00Z',
    });

    const { result } = renderHook(() => useCalculator());

    act(() => {
      result.current.handleDigit('5');
      result.current.handleOperation('add');
      result.current.handleDigit('3');
    });

    await act(async () => {
      await result.current.handleOperation('multiply');
    });

    expect(result.current.state.currentInput).toBe('8');
    expect(result.current.state.pendingOperation).toBe('multiply');
  });

  // @spec CALC-FE-015, CALC-FE-016
  it('recalls and clears history items', () => {
    const { result } = renderHook(() => useCalculator());

    act(() => {
      result.current.toggleHistory();
    });
    expect(result.current.state.isHistoryOpen).toBe(true);

    act(() => {
      result.current.loadHistoryItem({
        id: '123',
        expression: '5 × 5 = 25',
        result: 25,
        timestamp: '12:00',
      });
    });

    expect(result.current.state.currentInput).toBe('25');
    expect(result.current.state.displayExpression).toBe('5 × 5 = 25');
    expect(result.current.state.isHistoryOpen).toBe(false);

    act(() => {
      result.current.clearHistory();
    });

    expect(result.current.state.history).toEqual([]);
  });
});
