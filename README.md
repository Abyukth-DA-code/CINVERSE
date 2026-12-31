# CINVERSE — Corporate Identity Intelligence Platform

CINVERSE is an enterprise SaaS web application for validating and decoding 21-character Indian Corporate Identification Numbers (CIN).

## Main Capabilities

- **CIN Structural Validation:** Enforces 21-character length, ASCII alphanumeric rules, positional segment shapes, incorporation year bounds, and non-zero ROC registration serials.
- **Six-Segment Decoding:** Independently decodes Listing Status, 5-digit Industry/NIC Code, State/ROC Jurisdiction, Incorporation Year, Company Classification, and ROC Registration Number.
- **Transparent Classification & Provenance:** Distinguishes verified/current codes, historical jurisdiction codes (`OR`, `UT`, `UA`, `DD`, `DN`), uncertain secondary codes, and unbundled NIC dataset entries.
- **Field-Level Diagnostics:** Surfaces specific error codes, expected formats, warnings, and unsupported mappings without conflating syntax errors with unknown dictionary entries.

## Tech Stack

- **Framework:** React 19 + TypeScript
- **Build Tool:** Vite 8
- **Styling:** Tailwind CSS v4
- **Icons:** Lucide React
- **Testing:** Vitest + React Testing Library (`jsdom`)

## Project Structure

```text
src/
  app/                  # Root application shell (App.tsx)
  components/
    layout/             # Navbar and Footer
    landing/            # Hero, FeatureSection, HowItWorks
    decoder/            # Interactive CIN decoder dashboard components
  data/                 # Source-backed JSON classification dictionaries
  engine/               # Pure TypeScript CIN parser, validator, decoder, error handler
  hooks/                # React integration hook (useCinValidation.ts)
  styles/               # Tailwind CSS v4 configuration and base styles
  tests/                # Engine and frontend integration test suites
docs/                   # Format research, classification sources, architecture docs
```

## Prerequisites

- Node.js >= 20
- npm >= 10

## Installation

```bash
npm install
```

## Development

Start the local Vite development server:

```bash
npm run dev
```

## Testing

Run the full Vitest test suite:

```bash
npm test
```

Run Vitest in watch mode:

```bash
npm run test:watch
```

## Production Build

Type-check with `tsc -b` and build the production bundle:

```bash
npm run build
```

Preview the production build locally:

```bash
npm run preview
```

## CIN Validation Limitations

- **No Live MCA Verification:** Live verification against the Ministry of Corporate Affairs (`mca.gov.in`) Master Data registry is **not implemented**. Passing format and dictionary validation never confirms that a company is registered, active, or compliant with the MCA.
- **NIC Industry Dataset:** No full MoSPI NIC-2004 / NIC-2008 subclass dataset is bundled yet. Valid 5-digit industry codes are reported as structurally present (`PARTIALLY_DECODABLE`) rather than assigned fabricated descriptions.
- **Historical & Heuristic Bounds:** Minimum incorporation year (`1850`) and non-zero ROC serial (`!== 000000`) are safe domain heuristics rather than official MCA constants.
