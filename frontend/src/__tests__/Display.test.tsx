import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { Display } from '../components/Display';

describe('Display Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // @spec CALC-FE-017
  it('copies current input to clipboard and shows visual confirmation', async () => {
    const writeTextMock = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, {
      clipboard: {
        writeText: writeTextMock,
      },
    });

    render(
      <Display
        expression="10 + 5"
        currentInput="15"
        isLoading={false}
      />
    );

    const copyBtn = screen.getByRole('button', { name: /copy result/i });
    expect(copyBtn).toBeInTheDocument();

    await act(async () => {
      fireEvent.click(copyBtn);
    });

    expect(writeTextMock).toHaveBeenCalledWith('15');
  });

  it('renders expression and current input properly', () => {
    render(
      <Display
        expression="100 × 2 = 200"
        currentInput="200"
        isLoading={false}
      />
    );

    expect(screen.getByText('100 × 2 = 200')).toBeInTheDocument();
    expect(screen.getByTestId('main-display')).toHaveTextContent('200');
  });

  it('renders loading state when isLoading is true', () => {
    render(
      <Display
        expression="99 ^ 9"
        currentInput="99"
        isLoading={true}
      />
    );

    expect(screen.getByText('Computing...')).toBeInTheDocument();
  });

  it('applies large font scaling for short inputs (<= 8 chars)', () => {
    render(
      <Display
        expression=""
        currentInput="12345"
        isLoading={false}
      />
    );

    const displayElem = screen.getByTestId('main-display');
    expect(displayElem.className).toContain('text-4xl sm:text-5xl');
  });

  it('applies medium font scaling for medium length inputs (9 to 12 chars)', () => {
    render(
      <Display
        expression=""
        currentInput="1234567890"
        isLoading={false}
      />
    );

    const displayElem = screen.getByTestId('main-display');
    expect(displayElem.className).toContain('text-3xl sm:text-4xl');
  });

  it('applies smaller font scaling for long inputs (> 12 chars)', () => {
    render(
      <Display
        expression=""
        currentInput="123456789012345"
        isLoading={false}
      />
    );

    const displayElem = screen.getByTestId('main-display');
    expect(displayElem.className).toContain('text-2xl sm:text-3xl');
  });
});
