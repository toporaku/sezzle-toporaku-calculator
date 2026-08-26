import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Keypad } from '../components/Keypad';

describe('Keypad Component', () => {
  const defaultProps = {
    onDigit: vi.fn(),
    onDecimal: vi.fn(),
    onToggleSign: vi.fn(),
    onBackspace: vi.fn(),
    onOperation: vi.fn(),
    onUnary: vi.fn(),
    onEquals: vi.fn(),
    onClear: vi.fn(),
    onAllClear: vi.fn(),
    pendingOperation: null,
    isLoading: false,
  };

  // @spec CALC-FE-001, CALC-FE-002, CALC-FE-003, CALC-FE-004, CALC-FE-005, CALC-FE-006, CALC-FE-007, CALC-FE-009, CALC-FE-010
  it('renders all calculator buttons and handles click dispatches', () => {
    const onDigit = vi.fn();
    const onDecimal = vi.fn();
    const onToggleSign = vi.fn();
    const onBackspace = vi.fn();
    const onOperation = vi.fn();
    const onUnary = vi.fn();
    const onEquals = vi.fn();
    const onClear = vi.fn();
    const onAllClear = vi.fn();

    render(
      <Keypad
        {...defaultProps}
        onDigit={onDigit}
        onDecimal={onDecimal}
        onToggleSign={onToggleSign}
        onBackspace={onBackspace}
        onOperation={onOperation}
        onUnary={onUnary}
        onEquals={onEquals}
        onClear={onClear}
        onAllClear={onAllClear}
      />
    );

    // Test digit clicks
    fireEvent.click(screen.getByRole('button', { name: '7' }));
    expect(onDigit).toHaveBeenCalledWith('7');

    fireEvent.click(screen.getByRole('button', { name: '0' }));
    expect(onDigit).toHaveBeenCalledWith('0');

    // Test decimal click
    fireEvent.click(screen.getByRole('button', { name: /decimal/i }));
    expect(onDecimal).toHaveBeenCalled();

    // Test toggle sign click
    fireEvent.click(screen.getByRole('button', { name: /toggle sign/i }));
    expect(onToggleSign).toHaveBeenCalled();

    // Test backspace click
    fireEvent.click(screen.getByRole('button', { name: /backspace/i }));
    expect(onBackspace).toHaveBeenCalled();

    // Test clear and all-clear
    fireEvent.click(screen.getByRole('button', { name: /clear entry/i }));
    expect(onClear).toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: /all clear/i }));
    expect(onAllClear).toHaveBeenCalled();

    // Test operations
    fireEvent.click(screen.getByRole('button', { name: /add/i }));
    expect(onOperation).toHaveBeenCalledWith('add');

    fireEvent.click(screen.getByRole('button', { name: /subtract/i }));
    expect(onOperation).toHaveBeenCalledWith('subtract');

    fireEvent.click(screen.getByRole('button', { name: /multiply/i }));
    expect(onOperation).toHaveBeenCalledWith('multiply');

    fireEvent.click(screen.getByRole('button', { name: /divide/i }));
    expect(onOperation).toHaveBeenCalledWith('divide');

    fireEvent.click(screen.getByRole('button', { name: /power/i }));
    expect(onOperation).toHaveBeenCalledWith('power');

    // Test unaries
    fireEvent.click(screen.getByRole('button', { name: /square root/i }));
    expect(onUnary).toHaveBeenCalledWith('sqrt');

    fireEvent.click(screen.getByRole('button', { name: /percentage/i }));
    expect(onUnary).toHaveBeenCalledWith('percentage');

    // Test equals
    fireEvent.click(screen.getByRole('button', { name: /equals/i }));
    expect(onEquals).toHaveBeenCalled();
  });

  it('disables operation and equals buttons when isLoading is true', () => {
    render(<Keypad {...defaultProps} isLoading={true} />);

    expect(screen.getByRole('button', { name: /divide/i })).toBeDisabled();
    expect(screen.getByRole('button', { name: /multiply/i })).toBeDisabled();
    expect(screen.getByRole('button', { name: /subtract/i })).toBeDisabled();
    expect(screen.getByRole('button', { name: /add/i })).toBeDisabled();
    expect(screen.getByRole('button', { name: /power/i })).toBeDisabled();
    expect(screen.getByRole('button', { name: /square root/i })).toBeDisabled();
    expect(screen.getByRole('button', { name: /percentage/i })).toBeDisabled();
    expect(screen.getByRole('button', { name: /equals/i })).toBeDisabled();

    // Digit buttons remain enabled
    expect(screen.getByRole('button', { name: '5' })).not.toBeDisabled();
  });

  it('highlights the active pending operator button', () => {
    const { rerender } = render(
      <Keypad {...defaultProps} pendingOperation="add" />
    );

    const addBtn = screen.getByRole('button', { name: /add/i });
    expect(addBtn.className).toContain('bg-amber-500 text-slate-950 font-bold');

    const subBtn = screen.getByRole('button', { name: /subtract/i });
    expect(subBtn.className).not.toContain('text-slate-950 font-bold');

    // Switch pending operation to multiply
    rerender(<Keypad {...defaultProps} pendingOperation="multiply" />);
    const mulBtn = screen.getByRole('button', { name: /multiply/i });
    expect(mulBtn.className).toContain('bg-amber-500 text-slate-950 font-bold');
    expect(addBtn.className).not.toContain('text-slate-950 font-bold');
  });
});
