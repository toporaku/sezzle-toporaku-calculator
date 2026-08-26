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
