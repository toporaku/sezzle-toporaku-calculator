import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ErrorBanner } from '../components/ErrorBanner';

describe('ErrorBanner Component', () => {
  it('renders null when error is null', () => {
    const { container } = render(
      <ErrorBanner error={null} onDismiss={vi.fn()} />
    );
    expect(container.firstChild).toBeNull();
  });

  // @spec CALC-FE-012
  it('renders error message when error is provided', () => {
    render(
      <ErrorBanner
        error="division by zero is undefined"
        onDismiss={vi.fn()}
      />
    );

    expect(screen.getByText('division by zero is undefined')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /dismiss error/i })).toBeInTheDocument();
  });

  // @spec CALC-FE-012
  it('calls onDismiss when dismiss button is clicked', () => {
    const onDismiss = vi.fn();
    render(
      <ErrorBanner
        error="Invalid mathematical operation"
        onDismiss={onDismiss}
      />
    );

    const dismissBtn = screen.getByRole('button', { name: /dismiss error/i });
    fireEvent.click(dismissBtn);

    expect(onDismiss).toHaveBeenCalledTimes(1);
  });
});
