import { useState, useEffect, useCallback } from 'react';
import { Operation, HistoryItem, CalculatorState } from '../types/calculator';
import { calculate } from '../services/api';

const HISTORY_STORAGE_KEY = 'seezle_calculator_history_v1';

export function useCalculator() {
  const [state, setState] = useState<CalculatorState>(() => {
    let savedHistory: HistoryItem[] = [];
    try {
      const item = localStorage.getItem(HISTORY_STORAGE_KEY);
      if (item) {
        savedHistory = JSON.parse(item);
      }
    } catch {
      savedHistory = [];
    }

    return {
      currentInput: '0',
      previousInput: null,
      pendingOperation: null,
      displayExpression: '',
      isNewInput: true,
      isLoading: false,
      error: null,
      history: savedHistory,
      isHistoryOpen: false,
    };
  });

  // Sync history to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(state.history));
    } catch {
      // Ignore storage write errors (e.g. private mode quota)
    }
  }, [state.history]);

  // @spec CALC-FE-001
  const handleDigit = useCallback((digit: string) => {
    setState((prev) => {
      if (prev.error) {
        return {
          ...prev,
          currentInput: digit,
          error: null,
          isNewInput: false,
        };
      }

      if (prev.isNewInput || prev.currentInput === '0') {
        return {
          ...prev,
          currentInput: digit,
          isNewInput: false,
          error: null,
        };
      }

      // Max input length guard
      if (prev.currentInput.length >= 15) {
        return prev;
      }

      return {
        ...prev,
        currentInput: prev.currentInput + digit,
        error: null,
      };
    });
  }, []);

  // @spec CALC-FE-002
  const handleDecimal = useCallback(() => {
    setState((prev) => {
      if (prev.error) {
        return {
          ...prev,
          currentInput: '0.',
          error: null,
          isNewInput: false,
        };
      }

      if (prev.isNewInput) {
        return {
          ...prev,
          currentInput: '0.',
          isNewInput: false,
          error: null,
        };
      }

      if (prev.currentInput.includes('.')) {
        return prev;
      }

      return {
        ...prev,
        currentInput: prev.currentInput + '.',
        error: null,
      };
    });
  }, []);

  // @spec CALC-FE-003
  const handleToggleSign = useCallback(() => {
    setState((prev) => {
      if (prev.currentInput === '0' || prev.error) return prev;
      const nextInput = prev.currentInput.startsWith('-')
        ? prev.currentInput.slice(1)
        : '-' + prev.currentInput;
      return {
        ...prev,
        currentInput: nextInput,
      };
    });
  }, []);

  // @spec CALC-FE-004
  const handleBackspace = useCallback(() => {
    setState((prev) => {
      if (prev.error) return { ...prev, error: null, currentInput: '0' };
      if (prev.isNewInput) return prev;

      if (prev.currentInput.length <= 1 || (prev.currentInput.length === 2 && prev.currentInput.startsWith('-'))) {
        return {
          ...prev,
          currentInput: '0',
          isNewInput: true,
        };
      }

      return {
        ...prev,
        currentInput: prev.currentInput.slice(0, -1),
      };
    });
  }, []);

  // @spec CALC-FE-005
  const handleClear = useCallback(() => {
    setState((prev) => ({
      ...prev,
      currentInput: '0',
      error: null,
      isNewInput: true,
    }));
  }, []);

  // @spec CALC-FE-006
  const handleAllClear = useCallback(() => {
    setState((prev) => ({
      ...prev,
      currentInput: '0',
      previousInput: null,
      pendingOperation: null,
      displayExpression: '',
      isNewInput: true,
      error: null,
    }));
  }, []);

  const getOpSymbol = (op: Operation): string => {
    switch (op) {
      case 'add': return '+';
      case 'subtract': return '-';
      case 'multiply': return '×';
      case 'divide': return '÷';
      case 'power': return '^';
      case 'sqrt': return '√';
      case 'percentage': return '%';
    }
  };

  // @spec CALC-FE-007, CALC-FE-008
  const handleOperation = useCallback(async (op: Operation) => {
    setState((prev) => {
      if (prev.error) return prev;

      // If already pending and user typed a new operand, chain evaluate
      if (prev.pendingOperation && prev.previousInput !== null && !prev.isNewInput) {
        return { ...prev, isLoading: true };
      }

      const symbol = getOpSymbol(op);
      return {
        ...prev,
        previousInput: prev.currentInput,
        pendingOperation: op,
        displayExpression: `${prev.currentInput} ${symbol}`,
        isNewInput: true,
        error: null,
      };
    });

    // Check if we need to evaluate chained operation
    if (state.pendingOperation && state.previousInput !== null && !state.isNewInput) {
      const a = parseFloat(state.previousInput);
      const b = parseFloat(state.currentInput);

      try {
        const response = await calculate({
          operation: state.pendingOperation,
          a,
          b,
        });

        const symbol = getOpSymbol(op);
        const newHistoryItem: HistoryItem = {
          id: Math.random().toString(36).substring(2, 9),
          expression: response.formatted,
          result: response.result,
          timestamp: new Date().toLocaleTimeString(),
        };

        setState((prev) => ({
          ...prev,
          currentInput: String(response.result),
          previousInput: String(response.result),
          pendingOperation: op,
          displayExpression: `${response.result} ${symbol}`,
          isNewInput: true,
          isLoading: false,
          error: null,
          history: [newHistoryItem, ...prev.history].slice(0, 50),
        }));
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'Calculation error';
        setState((prev) => ({
          ...prev,
          isLoading: false,
          error: message,
        }));
      }
    }
  }, [state.pendingOperation, state.previousInput, state.currentInput, state.isNewInput]);

  // @spec CALC-FE-009, CALC-FE-011, CALC-FE-012
  const handleEquals = useCallback(async () => {
    if (!state.pendingOperation || state.previousInput === null) {
      return;
    }

    const a = parseFloat(state.previousInput);
    const b = parseFloat(state.currentInput);

    setState((prev) => ({ ...prev, isLoading: true, error: null }));

    try {
      const response = await calculate({
        operation: state.pendingOperation,
        a,
        b,
      });

      const newHistoryItem: HistoryItem = {
        id: Math.random().toString(36).substring(2, 9),
        expression: response.formatted,
        result: response.result,
        timestamp: new Date().toLocaleTimeString(),
      };

      setState((prev) => ({
        ...prev,
        currentInput: String(response.result),
        previousInput: null,
        pendingOperation: null,
        displayExpression: `${response.formatted}`,
        isNewInput: true,
        isLoading: false,
        error: null,
        history: [newHistoryItem, ...prev.history].slice(0, 50),
      }));
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Calculation failed';
      setState((prev) => ({
        ...prev,
        isLoading: false,
        error: message,
      }));
    }
  }, [state.pendingOperation, state.previousInput, state.currentInput]);

  // @spec CALC-FE-010
  const handleUnary = useCallback(async (op: 'sqrt' | 'percentage') => {
    const a = parseFloat(state.currentInput);
    setState((prev) => ({ ...prev, isLoading: true, error: null }));

    try {
      const response = await calculate({
        operation: op,
        a,
        b: state.previousInput !== null ? parseFloat(state.previousInput) : undefined,
      });

      const newHistoryItem: HistoryItem = {
        id: Math.random().toString(36).substring(2, 9),
        expression: response.formatted,
        result: response.result,
        timestamp: new Date().toLocaleTimeString(),
      };

      setState((prev) => ({
        ...prev,
        currentInput: String(response.result),
        displayExpression: response.formatted,
        isNewInput: true,
        isLoading: false,
        error: null,
        history: [newHistoryItem, ...prev.history].slice(0, 50),
      }));
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Calculation failed';
      setState((prev) => ({
        ...prev,
        isLoading: false,
        error: message,
      }));
    }
  }, [state.currentInput, state.previousInput]);

  // @spec CALC-FE-015
  const loadHistoryItem = useCallback((item: HistoryItem) => {
    setState((prev) => ({
      ...prev,
      currentInput: String(item.result),
      displayExpression: item.expression,
      isNewInput: true,
      error: null,
      isHistoryOpen: false,
    }));
  }, []);

  // @spec CALC-FE-016
  const clearHistory = useCallback(() => {
    setState((prev) => ({
      ...prev,
      history: [],
    }));
    try {
      localStorage.removeItem(HISTORY_STORAGE_KEY);
    } catch {
      // Ignore
    }
  }, []);

  const toggleHistory = useCallback(() => {
    setState((prev) => ({ ...prev, isHistoryOpen: !prev.isHistoryOpen }));
  }, []);

  const clearError = useCallback(() => {
    setState((prev) => ({ ...prev, error: null }));
  }, []);

  // @spec CALC-FE-018: Physical keyboard event listener
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // Ignore when focusing input or textarea
      if (['INPUT', 'TEXTAREA'].includes((event.target as HTMLElement)?.tagName)) {
        return;
      }

      const { key } = event;

      if (/^[0-9]$/.test(key)) {
        event.preventDefault();
        handleDigit(key);
      } else if (key === '.') {
        event.preventDefault();
        handleDecimal();
      } else if (key === '+') {
        event.preventDefault();
        handleOperation('add');
      } else if (key === '-') {
        event.preventDefault();
        handleOperation('subtract');
      } else if (key === '*' || key === 'x') {
        event.preventDefault();
        handleOperation('multiply');
      } else if (key === '/') {
        event.preventDefault();
        handleOperation('divide');
      } else if (key === '^') {
        event.preventDefault();
        handleOperation('power');
      } else if (key === '%') {
        event.preventDefault();
        handleUnary('percentage');
      } else if (key === 'Enter' || key === '=') {
        event.preventDefault();
        handleEquals();
      } else if (key === 'Escape') {
        event.preventDefault();
        handleAllClear();
      } else if (key === 'Backspace') {
        event.preventDefault();
        handleBackspace();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    handleDigit,
    handleDecimal,
    handleOperation,
    handleEquals,
    handleAllClear,
    handleBackspace,
    handleUnary,
  ]);

  return {
    state,
    handleDigit,
    handleDecimal,
    handleToggleSign,
    handleBackspace,
    handleOperation,
    handleUnary,
    handleEquals,
    handleClear,
    handleAllClear,
    loadHistoryItem,
    clearHistory,
    toggleHistory,
    clearError,
  };
}
