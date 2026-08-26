export type Operation = 
  | 'add' 
  | 'subtract' 
  | 'multiply' 
  | 'divide' 
  | 'power' 
  | 'sqrt' 
  | 'percentage';

export interface CalculationRequest {
  operation: Operation;
  a: number;
  b?: number;
}

export interface CalculationResponse {
  operation: Operation;
  a: number;
  b?: number;
  result: number;
  formatted: string;
  timestamp: string;
}

export interface ApiErrorResponse {
  error: string;
  code: string;
  details?: string;
}

export interface HistoryItem {
  id: string;
  expression: string;
  result: number;
  timestamp: string;
}

export interface CalculatorState {
  currentInput: string;
  previousInput: string | null;
  pendingOperation: Operation | null;
  displayExpression: string;
  isNewInput: boolean;
  isLoading: boolean;
  error: string | null;
  history: HistoryItem[];
  isHistoryOpen: boolean;
}

export type CalculatorAction =
  | { type: 'DIGIT'; payload: string }
  | { type: 'DECIMAL' }
  | { type: 'TOGGLE_SIGN' }
  | { type: 'BACKSPACE' }
  | { type: 'CLEAR' }
  | { type: 'ALL_CLEAR' }
  | { type: 'START_CALCULATION'; payload?: { previousInput?: string | null; pendingOperation?: Operation | null; displayExpression?: string; isLoading?: boolean } }
  | { type: 'CALCULATION_SUCCESS'; payload: { result: number; formatted: string; pendingOperation: Operation | null; historyItem: HistoryItem; previousInput: string | null } }
  | { type: 'SET_ERROR'; payload: string }
  | { type: 'LOAD_HISTORY_ITEM'; payload: HistoryItem }
  | { type: 'CLEAR_HISTORY' }
  | { type: 'TOGGLE_HISTORY' }
  | { type: 'CLEAR_ERROR' };

export function isHistoryItem(item: unknown): item is HistoryItem {
  if (typeof item !== 'object' || item === null) return false;
  const h = item as Record<string, unknown>;
  return (
    typeof h.id === 'string' &&
    typeof h.expression === 'string' &&
    typeof h.result === 'number' &&
    typeof h.timestamp === 'string'
  );
}
