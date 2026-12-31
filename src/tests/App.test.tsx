import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { App } from '../app/App';

describe('App', () => {
  it('renders the CINVERSE brand, hero headline, and decoder dashboard', () => {
    render(<App />);

    expect(screen.getAllByText('CINVERSE').length).toBeGreaterThanOrEqual(1);
    expect(
      screen.getByRole('heading', {
        name: 'Decode Corporate Identities with Precision.',
      }),
    ).toBeInTheDocument();
    expect(screen.getByTestId('empty-decoder-state')).toBeInTheDocument();
  });
});
