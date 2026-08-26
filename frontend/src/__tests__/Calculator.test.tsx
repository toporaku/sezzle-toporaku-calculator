import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { Calculator } from '../components/Calculator';

vi.mock('../services/api', () => ({
  calculate: vi.fn(),
  checkHealth: vi.fn().mockResolvedValue(true),
  ApiError: class ApiError extends Error {
    code: string;
    constructor(msg: string, code: string = 'ERR') {
      super(msg);
      this.code = code;
    }
  },
}));

describe('Calculator Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  it('renders application title and initial display of 0', async () => {
    await act(async () => {
      render(<Calculator />);
    });
    expect(screen.getByText('OmniCalc')).toBeInTheDocument();
    expect(screen.getByTestId('main-display')).toHaveTextContent('0');
  });

  it('updates display when numeric buttons are clicked', async () => {
    await act(async () => {
      render(<Calculator />);
    });
    const btn7 = screen.getByRole('button', { name: '7' });
    const btn8 = screen.getByRole('button', { name: '8' });

    await act(async () => {
      fireEvent.click(btn7);
      fireEvent.click(btn8);
    });

    expect(screen.getByTestId('main-display')).toHaveTextContent('78');
  });

  it('clears display when AC is clicked', async () => {
    await act(async () => {
      render(<Calculator />);
    });
    const btn9 = screen.getByRole('button', { name: '9' });
    const btnAC = screen.getByRole('button', { name: /all clear/i });

    await act(async () => {
      fireEvent.click(btn9);
    });
    expect(screen.getByTestId('main-display')).toHaveTextContent('9');

    await act(async () => {
      fireEvent.click(btnAC);
    });
    expect(screen.getByTestId('main-display')).toHaveTextContent('0');
  });

  it('opens history drawer when history button is clicked', async () => {
    await act(async () => {
      render(<Calculator />);
    });
    const historyBtn = screen.getByRole('button', { name: /toggle history/i });
    
    await act(async () => {
      fireEvent.click(historyBtn);
    });

    expect(screen.getByRole('dialog', { name: /calculation history/i })).toBeInTheDocument();
  });

  it('responds to physical keyboard input', async () => {
    await act(async () => {
      render(<Calculator />);
    });

    await act(async () => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: '4' }));
      window.dispatchEvent(new KeyboardEvent('keydown', { key: '2' }));
    });

    expect(screen.getByTestId('main-display')).toHaveTextContent('42');
  });
});

