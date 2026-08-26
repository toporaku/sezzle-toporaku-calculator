import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { HistoryDrawer } from '../components/HistoryDrawer';
import { HistoryItem } from '../types/calculator';

describe('HistoryDrawer Component', () => {
  const mockHistory: HistoryItem[] = [
    {
      id: 'h1',
      expression: '10 + 20',
      result: 30,
      timestamp: '11:00:00 AM',
    },
    {
      id: 'h2',
      expression: '5 × 6',
      result: 30,
      timestamp: '11:05:00 AM',
    },
  ];

  it('renders nothing when isOpen is false', () => {
    const { container } = render(
      <HistoryDrawer
        isOpen={false}
        history={mockHistory}
        onClose={vi.fn()}
        onSelect={vi.fn()}
        onClear={vi.fn()}
      />
    );
    expect(container.firstChild).toBeNull();
  });

  // @spec CALC-FE-014
  it('renders empty state when history is empty', () => {
    render(
      <HistoryDrawer
        isOpen={true}
        history={[]}
        onClose={vi.fn()}
        onSelect={vi.fn()}
        onClear={vi.fn()}
      />
    );

    expect(screen.getByText('Calculation History')).toBeInTheDocument();
    expect(screen.getByText('No calculation history yet')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /clear all history/i })).not.toBeInTheDocument();
  });

  // @spec CALC-FE-014
  it('renders history items list when history has entries', () => {
    render(
      <HistoryDrawer
        isOpen={true}
        history={mockHistory}
        onClose={vi.fn()}
        onSelect={vi.fn()}
        onClear={vi.fn()}
      />
    );

    expect(screen.getByText('10 + 20')).toBeInTheDocument();
    expect(screen.getByText('5 × 6')).toBeInTheDocument();
    expect(screen.getAllByText('30').length).toBe(2);
    expect(screen.getByRole('button', { name: /clear all history/i })).toBeInTheDocument();
  });

  // @spec CALC-FE-015
  it('calls onSelect with the clicked history item', () => {
    const onSelect = vi.fn();
    render(
      <HistoryDrawer
        isOpen={true}
        history={mockHistory}
        onClose={vi.fn()}
        onSelect={onSelect}
        onClear={vi.fn()}
      />
    );

    const firstItemBtn = screen.getByRole('button', { name: /recall calculation 10 \+ 20/i });
    fireEvent.click(firstItemBtn);

    expect(onSelect).toHaveBeenCalledWith(mockHistory[0]);
  });

  // @spec CALC-FE-016
  it('calls onClear when "Clear All History" is clicked', () => {
    const onClear = vi.fn();
    render(
      <HistoryDrawer
        isOpen={true}
        history={mockHistory}
        onClose={vi.fn()}
        onSelect={vi.fn()}
        onClear={onClear}
      />
    );

    const clearBtn = screen.getByRole('button', { name: /clear all history/i });
    fireEvent.click(clearBtn);

    expect(onClear).toHaveBeenCalledTimes(1);
  });

  it('calls onClose when close button (X) is clicked', () => {
    const onClose = vi.fn();
    render(
      <HistoryDrawer
        isOpen={true}
        history={mockHistory}
        onClose={onClose}
        onSelect={vi.fn()}
        onClear={vi.fn()}
      />
    );

    const closeBtn = screen.getByRole('button', { name: /close history/i });
    fireEvent.click(closeBtn);

    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
