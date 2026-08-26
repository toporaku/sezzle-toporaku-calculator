import React from 'react';
import { Operation } from '../types/calculator';
import { Delete } from 'lucide-react';

interface KeypadProps {
  onDigit: (digit: string) => void;
  onDecimal: () => void;
  onToggleSign: () => void;
  onBackspace: () => void;
  onOperation: (op: Operation) => void;
  onUnary: (op: 'sqrt' | 'percentage') => void;
  onEquals: () => void;
  onClear: () => void;
  onAllClear: () => void;
  pendingOperation: Operation | null;
  isLoading: boolean;
}

export const Keypad: React.FC<KeypadProps> = ({
  onDigit,
  onDecimal,
  onToggleSign,
  onBackspace,
  onOperation,
  onUnary,
  onEquals,
  onClear,
  onAllClear,
  pendingOperation,
  isLoading,
}) => {
  const baseBtnClass =
    'h-14 font-semibold text-lg rounded-xl flex items-center justify-center transition-all duration-150 active:scale-95 select-none focus:outline-none focus:ring-2 focus:ring-amber-500/50 disabled:opacity-50 disabled:pointer-events-none';

  const numBtnClass = `${baseBtnClass} bg-slate-800/80 hover:bg-slate-700/90 text-slate-100 shadow-sm hover:shadow border border-slate-700/50`;
  const fnBtnClass = `${baseBtnClass} bg-slate-800/40 hover:bg-slate-700/60 text-slate-300 border border-slate-800`;
  const opBtnClass = (op: Operation) =>
    `${baseBtnClass} border ${
      pendingOperation === op
        ? 'bg-amber-500 text-slate-950 font-bold shadow-lg shadow-amber-500/20 border-amber-400 ring-2 ring-amber-400'
        : 'bg-amber-500/15 hover:bg-amber-500/25 text-amber-400 border-amber-500/30'
    }`;
  const equalBtnClass = `${baseBtnClass} bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold shadow-lg shadow-emerald-500/20 border border-emerald-400`;
  const resetBtnClass = `${baseBtnClass} bg-rose-500/15 hover:bg-rose-500/25 text-rose-400 border border-rose-500/30 font-bold`;

  return (
    <div className="grid grid-cols-4 gap-2.5">
      {/* Row 1: Functions & Clear */}
      <button
        type="button"
        onClick={onAllClear}
        className={resetBtnClass}
        aria-label="All Clear"
        title="All Clear (Esc)"
      >
        AC
      </button>
      <button
        type="button"
        onClick={onClear}
        className={fnBtnClass}
        aria-label="Clear Entry"
        title="Clear Entry"
      >
        C
      </button>
      <button
        type="button"
        onClick={onBackspace}
        className={fnBtnClass}
        aria-label="Backspace"
        title="Backspace (Backspace)"
      >
        <Delete className="w-5 h-5" />
      </button>
      <button
        type="button"
        onClick={() => onOperation('divide')}
        className={opBtnClass('divide')}
        disabled={isLoading}
        aria-label="Divide"
      >
        ÷
      </button>

      {/* Row 2: Advanced Math */}
      <button
        type="button"
        onClick={() => onUnary('sqrt')}
        className={fnBtnClass}
        disabled={isLoading}
        aria-label="Square Root"
        title="Square Root"
      >
        √
      </button>
      <button
        type="button"
        onClick={() => onOperation('power')}
        className={opBtnClass('power')}
        disabled={isLoading}
        aria-label="Power"
        title="Exponentiation (^)"
      >
        xʸ
      </button>
      <button
        type="button"
        onClick={() => onUnary('percentage')}
        className={fnBtnClass}
        disabled={isLoading}
        aria-label="Percentage"
        title="Percentage (%)"
      >
        %
      </button>
      <button
        type="button"
        onClick={() => onOperation('multiply')}
        className={opBtnClass('multiply')}
        disabled={isLoading}
        aria-label="Multiply"
      >
        ×
      </button>

      {/* Row 3: Digits 7, 8, 9 & Subtract */}
      <button
        type="button"
        onClick={() => onDigit('7')}
        className={numBtnClass}
      >
        7
      </button>
      <button
        type="button"
        onClick={() => onDigit('8')}
        className={numBtnClass}
      >
        8
      </button>
      <button
        type="button"
        onClick={() => onDigit('9')}
        className={numBtnClass}
      >
        9
      </button>
      <button
        type="button"
        onClick={() => onOperation('subtract')}
        className={opBtnClass('subtract')}
        disabled={isLoading}
        aria-label="Subtract"
      >
        −
      </button>

      {/* Row 4: Digits 4, 5, 6 & Add */}
      <button
        type="button"
        onClick={() => onDigit('4')}
        className={numBtnClass}
      >
        4
      </button>
      <button
        type="button"
        onClick={() => onDigit('5')}
        className={numBtnClass}
      >
        5
      </button>
      <button
        type="button"
        onClick={() => onDigit('6')}
        className={numBtnClass}
      >
        6
      </button>
      <button
        type="button"
        onClick={() => onOperation('add')}
        className={opBtnClass('add')}
        disabled={isLoading}
        aria-label="Add"
      >
        +
      </button>

      {/* Row 5: Digits 1, 2, 3 & Equals spanning vertically */}
      <button
        type="button"
        onClick={() => onDigit('1')}
        className={numBtnClass}
      >
        1
      </button>
      <button
        type="button"
        onClick={() => onDigit('2')}
        className={numBtnClass}
      >
        2
      </button>
      <button
        type="button"
        onClick={() => onDigit('3')}
        className={numBtnClass}
      >
        3
      </button>
      <button
        type="button"
        onClick={onEquals}
        className={`${equalBtnClass} row-span-2`}
        disabled={isLoading}
        aria-label="Equals"
        title="Calculate (Enter / =)"
      >
        =
      </button>

      {/* Row 6: Sign, 0, Decimal */}
      <button
        type="button"
        onClick={onToggleSign}
        className={fnBtnClass}
        aria-label="Toggle Sign"
      >
        ±
      </button>
      <button
        type="button"
        onClick={() => onDigit('0')}
        className={numBtnClass}
      >
        0
      </button>
      <button
        type="button"
        onClick={onDecimal}
        className={numBtnClass}
        aria-label="Decimal"
      >
        .
      </button>
    </div>
  );
};
