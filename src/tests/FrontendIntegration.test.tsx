import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { App } from '../app/App';

describe('CINVERSE Frontend Integration', () => {
  it('renders navbar navigation links, skip link, and landing sections', () => {
    render(<App />);

    expect(
      screen.getByRole('link', { name: 'Skip to CIN decoder' }),
    ).toHaveAttribute('href', '#decoder');

    const nav = screen.getByRole('navigation', { name: 'Primary navigation' });
    expect(within(nav).getByRole('link', { name: 'Platform' })).toHaveAttribute(
      'href',
      '#platform',
    );
    expect(within(nav).getByRole('link', { name: 'Features' })).toHaveAttribute(
      'href',
      '#features',
    );
    expect(
      within(nav).getByRole('link', { name: 'How It Works' }),
    ).toHaveAttribute('href', '#how-it-works');
    expect(
      within(nav).getByRole('link', { name: 'Documentation' }),
    ).toHaveAttribute('href', '#documentation');
    expect(
      screen.getByRole('button', { name: 'Launch Decoder' }),
    ).toBeInTheDocument();

    expect(screen.getByText('CIN Structural Validation')).toBeInTheDocument();
    expect(screen.getByText('Six-Segment Decoding')).toBeInTheDocument();
    expect(screen.getByText('LLPIN Validation')).toBeInTheDocument();
    expect(screen.getByText('Bulk Identifier Processing')).toBeInTheDocument();
    expect(screen.getByText('Company Classification')).toBeInTheDocument();
    expect(screen.getByText('Transparent Error Reporting')).toBeInTheDocument();

    expect(
      screen.getByRole('heading', { name: 'Single CIN Decoder' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Bulk CIN + LLPIN Checker' }),
    ).toBeInTheDocument();
  });

  it('updates character counter as user types and clears input with Clear button', () => {
    render(<App />);

    const input = screen.getByLabelText(
      'Corporate Identification Number (CIN)',
    ) as HTMLInputElement;
    expect(screen.getByTestId('cin-char-counter')).toHaveTextContent('0/21');

    fireEvent.change(input, { target: { value: 'L17110MH1973PLC019786' } });
    expect(screen.getByTestId('cin-char-counter')).toHaveTextContent('21/21');

    fireEvent.click(screen.getByRole('button', { name: 'Clear CIN input' }));
    expect(input.value).toBe('');
    expect(screen.getByTestId('cin-char-counter')).toHaveTextContent('0/21');
  });

  it('supports keyboard form submission and displays MCA disclaimer', () => {
    render(<App />);

    const input = screen.getByLabelText('Corporate Identification Number (CIN)');
    const form = screen.getByRole('form', { name: 'CIN decoder form' });

    fireEvent.change(input, { target: { value: '  l17110mh1973plc019786  ' } });
    fireEvent.submit(form);

    expect(screen.getByTestId('validation-status-banner')).toHaveTextContent(
      'Partially Decodable',
    );
    expect(screen.getByTestId('cin-segment-visualizer')).toHaveTextContent(
      'Maharashtra',
    );
    expect(screen.getByTestId('cin-segment-visualizer')).toHaveTextContent(
      'Public Limited Company',
    );
    expect(
      screen.getByTestId('cin-segment-visualizer').querySelectorAll('span')
        .length,
    ).toBeGreaterThan(0);
    expect(
      screen.getAllByText('Structurally Valid'),
    ).toHaveLength(2);
    expect(screen.queryByText(/ROC Mumbai \/ Pune \/ Nagpur/i)).not.toBeInTheDocument();
    expect(screen.getByTestId('error-panel')).toHaveTextContent(
      'Format validation does not confirm MCA registration or active company status.',
    );
  });

  it('renders accessible role="alert" errors for invalid CIN and resets cleanly', () => {
    render(<App />);

    const input = screen.getByLabelText(
      'Corporate Identification Number (CIN)',
    ) as HTMLInputElement;
    fireEvent.change(input, { target: { value: 'INVALID_CIN' } });
    fireEvent.click(screen.getByRole('button', { name: /Decode CIN/i }));

    expect(screen.getByTestId('validation-status-banner')).toHaveTextContent(
      'Invalid Structure',
    );
    const alertRegion = screen.getByRole('alert');
    expect(alertRegion).toHaveTextContent('INVALID_LENGTH');
    expect(alertRegion).toHaveTextContent('INVALID_CHARACTERS');

    fireEvent.click(screen.getByRole('button', { name: /Reset decoder/i }));
    expect(input.value).toBe('');
    expect(screen.getByTestId('empty-decoder-state')).toBeInTheDocument();
  });

  it('renders unsupported classification and historical state warnings across consecutive submissions', () => {
    render(<App />);

    const input = screen.getByLabelText(
      'Corporate Identification Number (CIN)',
    ) as HTMLInputElement;
    const decodeBtn = screen.getByRole('button', { name: /Decode CIN/i });

    // 1. Unsupported classification
    fireEvent.change(input, { target: { value: 'U62011MH2020XYZ012345' } });
    fireEvent.click(decodeBtn);
    expect(screen.getByTestId('validation-status-banner')).toHaveTextContent(
      'Unsupported Mapping',
    );
    expect(screen.getByTestId('error-panel')).toHaveTextContent(
      'UNSUPPORTED_CLASSIFICATION_CODE',
    );

    // 2. Historical state code (OR)
    fireEvent.change(input, { target: { value: 'U01111OR1998PTC005432' } });
    fireEvent.click(decodeBtn);
    expect(screen.getByTestId('validation-status-banner')).toHaveTextContent(
      'Partially Decodable',
    );
    expect(screen.getByTestId('cin-segment-visualizer')).toHaveTextContent(
      'Historical',
    );
    expect(screen.getByTestId('error-panel')).toHaveTextContent(
      'HISTORICAL_STATE_CODE',
    );

    // 3. Example format button + Reset after decoded result
    fireEvent.click(
      screen.getByRole('button', {
        name: /Load example CIN L17110MH1973PLC019786/i,
      }),
    );
    expect(screen.getByTestId('cin-segment-visualizer')).toHaveTextContent(
      'Maharashtra',
    );

    fireEvent.click(screen.getByRole('button', { name: /Reset decoder/i }));
    expect(input.value).toBe('');
    expect(screen.getByTestId('empty-decoder-state')).toBeInTheDocument();
  });

  it('supports mobile menu open, Escape close, and Launch Decoder scrolling', () => {
    Element.prototype.scrollIntoView = vi.fn();
    render(<App />);

    const menuButton = screen.getByRole('button', {
      name: 'Open navigation menu',
    });
    fireEvent.click(menuButton);
    expect(
      screen.getByRole('navigation', { name: 'Mobile navigation' }),
    ).toBeInTheDocument();

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(
      screen.queryByRole('navigation', { name: 'Mobile navigation' }),
    ).not.toBeInTheDocument();

    fireEvent.click(menuButton);
    fireEvent.click(
      screen.getAllByRole('button', { name: 'Launch Decoder' })[0],
    );
    expect(Element.prototype.scrollIntoView).toHaveBeenCalled();
  });

  it('validates mixed CIN and LLPIN batch, shows summary stats, and resets cleanly', () => {
    render(<App />);

    const textarea = screen.getByLabelText(
      'Identifiers (one CIN or LLPIN per line)',
    ) as HTMLTextAreaElement;
    const validateAllBtn = screen.getByRole('button', {
      name: /Validate All/i,
    });

    fireEvent.change(textarea, {
      target: {
        value: 'L17110MH1973PLC019786\n\naab-1234\nINVALID_ID',
      },
    });
    fireEvent.click(validateAllBtn);

    const summary = screen.getByTestId('bulk-summary-stats');
    expect(summary).toHaveTextContent('Total Processed3');
    expect(summary).toHaveTextContent('CIN Count1');
    expect(summary).toHaveTextContent('LLPIN Count1');
    expect(summary).toHaveTextContent('Valid Format2');
    expect(summary).toHaveTextContent('Invalid Format1');

    const bulkSection = screen.getByTestId('bulk-results-section');
    expect(bulkSection).toHaveTextContent('AAB-1234');
    expect(bulkSection).toHaveTextContent('Not applicable');
    expect(bulkSection).toHaveTextContent('Not encoded');
    expect(bulkSection).toHaveTextContent(
      'Format validation does not confirm MCA registration or active company/LLP status.',
    );

    // Repeated submission via example batch
    fireEvent.click(
      screen.getByRole('button', {
        name: /Load example mixed CIN and LLPIN batch/i,
      }),
    );
    expect(screen.getByTestId('bulk-summary-stats')).toHaveTextContent(
      'Total Processed5',
    );

    // Reset bulk checker
    fireEvent.click(screen.getByRole('button', { name: /Reset bulk checker/i }));
    expect(textarea.value).toBe('');
    expect(
      screen.queryByTestId('bulk-results-section'),
    ).not.toBeInTheDocument();
  });

  it('handles very long single-CIN input without losing input or crashing', () => {
    render(<App />);

    const veryLongInput = 'L'.repeat(120);
    const input = screen.getByLabelText(
      'Corporate Identification Number (CIN)',
    ) as HTMLInputElement;

    fireEvent.change(input, { target: { value: veryLongInput } });
    expect(screen.getByTestId('cin-char-counter')).toHaveTextContent('120/21');

    fireEvent.click(screen.getByRole('button', { name: /Decode CIN/i }));

    expect(input.value).toBe(veryLongInput);
    expect(screen.getByTestId('validation-status-banner')).toHaveTextContent(
      'Invalid Structure',
    );
    expect(screen.getByRole('alert')).toHaveTextContent('INVALID_LENGTH');
  });
});
