import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { Calculator } from '../components/Calculator';
import { checkHealth } from '../services/api';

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

  // @spec CALC-FE-014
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

  // @spec CALC-FE-015
  it('recalls history item and updates display when clicked', async () => {
    const mockHistory = [
      {
        id: 'hist-1',
        expression: '12 + 8 = 20',
        result: 20,
        timestamp: '10:00 AM',
      },
    ];
    localStorage.setItem('seezle_calculator_history_v1', JSON.stringify(mockHistory));

    await act(async () => {
      render(<Calculator />);
    });

    // Open history drawer
    const historyBtn = screen.getByRole('button', { name: /toggle history/i });
    await act(async () => {
      fireEvent.click(historyBtn);
    });

    // Click recall button for the history item
    const recallBtn = screen.getByRole('button', { name: /recall calculation 12 \+ 8 = 20/i });
    await act(async () => {
      fireEvent.click(recallBtn);
    });

    // Display should be updated with recalled result and expression
    expect(screen.getByTestId('main-display')).toHaveTextContent('20');
    expect(screen.getByText('12 + 8 = 20')).toBeInTheDocument();
  });

  // @spec CALC-FE-018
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

  // @spec CALC-FE-021
  it('displays Connecting... state before health check resolves', async () => {
    let resolveHealth!: (val: boolean) => void;
    vi.mocked(checkHealth).mockImplementationOnce(
      () => new Promise((resolve) => { resolveHealth = resolve; })
    );

    render(<Calculator />);
    expect(screen.getByText('Connecting...')).toBeInTheDocument();

    await act(async () => {
      resolveHealth(true);
    });
    expect(screen.getByText('API Connected')).toBeInTheDocument();
  });

  // @spec CALC-FE-021
  it('displays API Offline badge when backend health check fails', async () => {
    vi.mocked(checkHealth).mockResolvedValueOnce(false);

    await act(async () => {
      render(<Calculator />);
    });

    expect(screen.getByText('API Offline')).toBeInTheDocument();
  });
});

