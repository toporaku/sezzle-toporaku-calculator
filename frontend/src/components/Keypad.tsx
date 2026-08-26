import React, { memo } from 'react';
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

type ButtonConfig = {
  type: 'action' | 'digit' | 'operation' | 'unary';
  label: string | React.ReactNode;
  ariaLabel: string;
  title?: string;
  value?: string | Operation | 'sqrt' | 'percentage';
  className?: string;
  disabled?: boolean;
};

export const Keypad: React.FC<KeypadProps> = memo(({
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
  const equalBtnClass = `${baseBtnClass} bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold shadow-lg shadow-emerald-500/20 border border-emerald-400 row-span-2`;
  const resetBtnClass = `${baseBtnClass} bg-rose-500/15 hover:bg-rose-500/25 text-rose-400 border border-rose-500/30 font-bold`;

  const BUTTON_CONFIG: ButtonConfig[] = [
    // Row 1
    { type: 'action', label: 'AC', ariaLabel: 'All Clear', title: 'All Clear (Esc)', value: 'ALL_CLEAR', className: resetBtnClass },
    { type: 'action', label: 'C', ariaLabel: 'Clear Entry', title: 'Clear Entry', value: 'CLEAR', className: fnBtnClass },
    { type: 'action', label: <Delete className="w-5 h-5" />, ariaLabel: 'Backspace', title: 'Backspace (Backspace)', value: 'BACKSPACE', className: fnBtnClass },
    { type: 'operation', label: '÷', ariaLabel: 'Divide', value: 'divide', className: opBtnClass('divide'), disabled: isLoading },
    // Row 2
    { type: 'unary', label: '√', ariaLabel: 'Square Root', title: 'Square Root', value: 'sqrt', className: fnBtnClass, disabled: isLoading },
    { type: 'operation', label: 'xʸ', ariaLabel: 'Power', title: 'Exponentiation (^)', value: 'power', className: opBtnClass('power'), disabled: isLoading },
    { type: 'unary', label: '%', ariaLabel: 'Percentage', title: 'Percentage (%)', value: 'percentage', className: fnBtnClass, disabled: isLoading },
    { type: 'operation', label: '×', ariaLabel: 'Multiply', value: 'multiply', className: opBtnClass('multiply'), disabled: isLoading },
    // Row 3
    { type: 'digit', label: '7', ariaLabel: '7', value: '7', className: numBtnClass },
    { type: 'digit', label: '8', ariaLabel: '8', value: '8', className: numBtnClass },
    { type: 'digit', label: '9', ariaLabel: '9', value: '9', className: numBtnClass },
    { type: 'operation', label: '−', ariaLabel: 'Subtract', value: 'subtract', className: opBtnClass('subtract'), disabled: isLoading },
    // Row 4
    { type: 'digit', label: '4', ariaLabel: '4', value: '4', className: numBtnClass },
    { type: 'digit', label: '5', ariaLabel: '5', value: '5', className: numBtnClass },
    { type: 'digit', label: '6', ariaLabel: '6', value: '6', className: numBtnClass },
    { type: 'operation', label: '+', ariaLabel: 'Add', value: 'add', className: opBtnClass('add'), disabled: isLoading },
    // Row 5
    { type: 'digit', label: '1', ariaLabel: '1', value: '1', className: numBtnClass },
    { type: 'digit', label: '2', ariaLabel: '2', value: '2', className: numBtnClass },
    { type: 'digit', label: '3', ariaLabel: '3', value: '3', className: numBtnClass },
    { type: 'action', label: '=', ariaLabel: 'Equals', title: 'Calculate (Enter / =)', value: 'EQUALS', className: equalBtnClass, disabled: isLoading },
    // Row 6
    { type: 'action', label: '±', ariaLabel: 'Toggle Sign', value: 'TOGGLE_SIGN', className: fnBtnClass },
    { type: 'digit', label: '0', ariaLabel: '0', value: '0', className: numBtnClass },
    { type: 'action', label: '.', ariaLabel: 'Decimal', value: 'DECIMAL', className: numBtnClass },
  ];

  const handleClick = (btn: ButtonConfig) => {
    switch (btn.type) {
      case 'digit':
        onDigit(btn.value as string);
        break;
      case 'operation':
        onOperation(btn.value as Operation);
        break;
      case 'unary':
        onUnary(btn.value as 'sqrt' | 'percentage');
        break;
      case 'action':
        switch (btn.value) {
          case 'ALL_CLEAR': onAllClear(); break;
          case 'CLEAR': onClear(); break;
          case 'BACKSPACE': onBackspace(); break;
          case 'EQUALS': onEquals(); break;
          case 'TOGGLE_SIGN': onToggleSign(); break;
          case 'DECIMAL': onDecimal(); break;
        }
        break;
    }
  };

  return (
    <div className="grid grid-cols-4 gap-2.5">
      {BUTTON_CONFIG.map((btn, i) => (
        <button
          key={i}
          type="button"
          onClick={() => handleClick(btn)}
          className={btn.className}
          disabled={btn.disabled}
          aria-label={btn.ariaLabel}
          title={btn.title}
        >
          {btn.label}
        </button>
      ))}
    </div>
  );
});
