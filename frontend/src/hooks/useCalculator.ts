import { useReducer, useEffect, useCallback, useRef } from 'react';
import { Operation, HistoryItem, CalculatorState, CalculatorAction, isHistoryItem } from '../types/calculator';
import { calculate } from '../services/api';

const HISTORY_STORAGE_KEY = 'seezle_calculator_history_v1';

export const OP_SYMBOLS: Record<Operation, string> = {
  add: '+',
  subtract: '-',
  multiply: '×',
  divide: '÷',
  power: '^',
  sqrt: '√',
  percentage: '%'
};

export function calculatorReducer(state: CalculatorState, action: CalculatorAction): CalculatorState {
  switch (action.type) {
    // @spec CALC-FE-001
    case 'DIGIT':
      if (state.error) return { ...state, currentInput: action.payload, error: null, isNewInput: false };
      if (state.isNewInput || state.currentInput === '0') return { ...state, currentInput: action.payload, isNewInput: false, error: null };
      // @spec CALC-FE-019
      if (state.currentInput.length >= 15) return state;
      return { ...state, currentInput: state.currentInput + action.payload, error: null };
    // @spec CALC-FE-002
    case 'DECIMAL':
      if (state.error) return { ...state, currentInput: '0.', error: null, isNewInput: false };
      if (state.isNewInput) return { ...state, currentInput: '0.', isNewInput: false, error: null };
      if (state.currentInput.includes('.')) return state;
      return { ...state, currentInput: state.currentInput + '.', error: null };
    // @spec CALC-FE-003
    case 'TOGGLE_SIGN':
      if (state.currentInput === '0' || state.error) return state;
      return { ...state, currentInput: state.currentInput.startsWith('-') ? state.currentInput.slice(1) : '-' + state.currentInput };
    // @spec CALC-FE-004
    case 'BACKSPACE':
      if (state.error) return { ...state, error: null, currentInput: '0' };
      if (state.isNewInput) return state;
      if (state.currentInput.length <= 1 || (state.currentInput.length === 2 && state.currentInput.startsWith('-'))) {
        return { ...state, currentInput: '0', isNewInput: true };
      }
      return { ...state, currentInput: state.currentInput.slice(0, -1) };
    // @spec CALC-FE-005
    case 'CLEAR':
      return { ...state, currentInput: '0', error: null, isNewInput: true };
    // @spec CALC-FE-006
    case 'ALL_CLEAR':
      return { ...state, currentInput: '0', previousInput: null, pendingOperation: null, displayExpression: '', isNewInput: true, error: null };
    case 'START_CALCULATION':
      return { ...state, ...action.payload, isLoading: action.payload?.isLoading ?? true, error: null, isNewInput: true };
    case 'CALCULATION_SUCCESS':
      return {
        ...state,
        currentInput: String(action.payload.result),
        previousInput: action.payload.previousInput,
        pendingOperation: action.payload.pendingOperation,
        displayExpression: action.payload.formatted,
        isNewInput: true,
        isLoading: false,
        error: null,
        history: [action.payload.historyItem, ...state.history].slice(0, 50),
      };
    case 'SET_ERROR':
      return { ...state, isLoading: false, error: action.payload };
    case 'LOAD_HISTORY_ITEM':
      return { ...state, currentInput: String(action.payload.result), displayExpression: action.payload.expression, isNewInput: true, error: null, isHistoryOpen: false };
    case 'CLEAR_HISTORY':
      return { ...state, history: [] };
    case 'TOGGLE_HISTORY':
      return { ...state, isHistoryOpen: !state.isHistoryOpen };
    case 'CLEAR_ERROR':
      return { ...state, error: null };
    default:
      return state;
  }
}

export function useCalculator() {
  const [state, dispatch] = useReducer(calculatorReducer, undefined, () => {
    let savedHistory: HistoryItem[] = [];
    try {
      const item = localStorage.getItem(HISTORY_STORAGE_KEY);
      if (item) {
        const parsed = JSON.parse(item);
        if (Array.isArray(parsed)) {
          savedHistory = parsed.filter(isHistoryItem);
        }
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

  const stateRef = useRef(state);
  stateRef.current = state; // Always up to date

  // Sync history to localStorage
  // @spec CALC-FE-013, CALC-FE-020
  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(state.history));
    } catch {
      // Ignore storage write errors (e.g. private mode quota)
    }
  }, [state.history]);

  const handleDigit = useCallback((digit: string) => dispatch({ type: 'DIGIT', payload: digit }), []);
  const handleDecimal = useCallback(() => dispatch({ type: 'DECIMAL' }), []);
  const handleToggleSign = useCallback(() => dispatch({ type: 'TOGGLE_SIGN' }), []);
  const handleBackspace = useCallback(() => dispatch({ type: 'BACKSPACE' }), []);
  const handleClear = useCallback(() => dispatch({ type: 'CLEAR' }), []);
  const handleAllClear = useCallback(() => dispatch({ type: 'ALL_CLEAR' }), []);
  // @spec CALC-FE-015
  const loadHistoryItem = useCallback((item: HistoryItem) => dispatch({ type: 'LOAD_HISTORY_ITEM', payload: item }), []);
  // @spec CALC-FE-016
  const clearHistory = useCallback(() => {
    dispatch({ type: 'CLEAR_HISTORY' });
    try { localStorage.removeItem(HISTORY_STORAGE_KEY); } catch {}
  }, []);
  const toggleHistory = useCallback(() => dispatch({ type: 'TOGGLE_HISTORY' }), []);
  const clearError = useCallback(() => dispatch({ type: 'CLEAR_ERROR' }), []);

  // @spec CALC-FE-007, CALC-FE-008
  const handleOperation = useCallback(async (op: Operation) => {
    const currentState = stateRef.current;
    if (currentState.error) return;

    if (currentState.pendingOperation && currentState.previousInput !== null && !currentState.isNewInput) {
      dispatch({ type: 'START_CALCULATION', payload: { isLoading: true } });
      const a = parseFloat(currentState.previousInput);
      const b = parseFloat(currentState.currentInput);

      try {
        const response = await calculate({ operation: currentState.pendingOperation, a, b });
        const symbol = OP_SYMBOLS[op];
        const newHistoryItem: HistoryItem = {
          id: Math.random().toString(36).substring(2, 9),
          expression: response.formatted,
          result: response.result,
          timestamp: new Date().toLocaleTimeString(),
        };

        dispatch({
          type: 'CALCULATION_SUCCESS',
          payload: {
            result: response.result,
            formatted: `${response.result} ${symbol}`,
            pendingOperation: op,
            previousInput: String(response.result),
            historyItem: newHistoryItem,
          }
        });
      } catch (err: unknown) {
        dispatch({ type: 'SET_ERROR', payload: err instanceof Error ? err.message : 'Calculation error' });
      }
    } else {
      dispatch({
        type: 'START_CALCULATION',
        payload: {
          previousInput: currentState.currentInput,
          pendingOperation: op,
          displayExpression: `${currentState.currentInput} ${OP_SYMBOLS[op]}`,
          isLoading: false
        }
      });
    }
  }, []);

  // @spec CALC-FE-009, CALC-FE-011, CALC-FE-012
  const handleEquals = useCallback(async () => {
    const currentState = stateRef.current;
    if (!currentState.pendingOperation || currentState.previousInput === null) return;

    dispatch({ type: 'START_CALCULATION', payload: { isLoading: true } });
    const a = parseFloat(currentState.previousInput);
    const b = parseFloat(currentState.currentInput);

    try {
      const response = await calculate({ operation: currentState.pendingOperation, a, b });
      const newHistoryItem: HistoryItem = {
        id: Math.random().toString(36).substring(2, 9),
        expression: response.formatted,
        result: response.result,
        timestamp: new Date().toLocaleTimeString(),
      };

      dispatch({
        type: 'CALCULATION_SUCCESS',
        payload: {
          result: response.result,
          formatted: response.formatted,
          pendingOperation: null,
          previousInput: null,
          historyItem: newHistoryItem,
        }
      });
    } catch (err: unknown) {
      dispatch({ type: 'SET_ERROR', payload: err instanceof Error ? err.message : 'Calculation failed' });
    }
  }, []);

  // @spec CALC-FE-010
  const handleUnary = useCallback(async (op: 'sqrt' | 'percentage') => {
    const currentState = stateRef.current;
    dispatch({ type: 'START_CALCULATION', payload: { isLoading: true } });
    const a = parseFloat(currentState.currentInput);

    try {
      const response = await calculate({
        operation: op,
        a,
        b: currentState.previousInput !== null ? parseFloat(currentState.previousInput) : undefined,
      });

      const newHistoryItem: HistoryItem = {
        id: Math.random().toString(36).substring(2, 9),
        expression: response.formatted,
        result: response.result,
        timestamp: new Date().toLocaleTimeString(),
      };

      dispatch({
        type: 'CALCULATION_SUCCESS',
        payload: {
          result: response.result,
          formatted: response.formatted,
          pendingOperation: currentState.pendingOperation,
          previousInput: currentState.previousInput,
          historyItem: newHistoryItem,
        }
      });
    } catch (err: unknown) {
      dispatch({ type: 'SET_ERROR', payload: err instanceof Error ? err.message : 'Calculation failed' });
    }
  }, []);

  // @spec CALC-FE-018
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA'].includes((event.target as HTMLElement)?.tagName)) return;
      const { key } = event;
      if (/^[0-9]$/.test(key)) { event.preventDefault(); handleDigit(key); }
      else if (key === '.') { event.preventDefault(); handleDecimal(); }
      else if (key === '+') { event.preventDefault(); handleOperation('add'); }
      else if (key === '-') { event.preventDefault(); handleOperation('subtract'); }
      else if (key === '*' || key === 'x') { event.preventDefault(); handleOperation('multiply'); }
      else if (key === '/') { event.preventDefault(); handleOperation('divide'); }
      else if (key === '^') { event.preventDefault(); handleOperation('power'); }
      else if (key === '%') { event.preventDefault(); handleUnary('percentage'); }
      else if (key === 'Enter' || key === '=') { event.preventDefault(); handleEquals(); }
      else if (key === 'Escape') { event.preventDefault(); handleAllClear(); }
      else if (key === 'Backspace') { event.preventDefault(); handleBackspace(); }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleDigit, handleDecimal, handleOperation, handleEquals, handleAllClear, handleBackspace, handleUnary]);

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
