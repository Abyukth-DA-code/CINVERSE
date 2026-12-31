# CINVERSE — AI Steering & Technical Evidence

## 1. Project Objective
CINVERSE is a client-side Corporate Identity Intelligence Platform designed for Chartered Accountants, legal counsel, business owners, and corporate compliance professionals to validate and decode Indian **Corporate Identification Numbers (CIN)** and **Limited Liability Partnership Identification Numbers (LLPIN)**.

---

## 2. AI-Assisted Development Workflow & Human Steering
CINVERSE was built incrementally across structured milestones (`01`–`11`), where every milestone enforced strict scope boundaries, verification gates (`npm test`, `npm run build`), and human review before advancing:
1. **Research-First Gate (Milestones 01–02):** Before writing any validation code, Indian CIN format rules, state codes, and company classifications were researched and documented with source URLs and confidence tags (`docs/CIN_FORMAT_RESEARCH.md`, `docs/CLASSIFICATION_SOURCES.md`).
2. **Isolated Engine Before UI (Milestone 03):** The pure TypeScript engine (`src/engine/`) and JSON dictionaries (`src/data/`) were built and unit-tested first, completely independent of React.
3. **UI Integration & QA (Milestones 04–05):** React hooks (`useCinValidation.ts`) and components (`src/components/`) were layered on top without duplicating validation rules.
4. **Inspection-Only Audits & Pre-Commit Refinements (Milestones 06–07B):** An inspection-only Unslop audit and pre-commit accuracy pass caught over-claimed labels before any Git commit.
5. **LLPIN + Bulk Checker & Hardening (Milestones 08–09.1):** Added separate LLPIN validation, mixed bulk checking, a 500-line safety cap, and business-accurate copy refinements.

---

## 3. Preventing Hallucinated or Unsupported Claims
Several concrete guardrails were steered into the codebase to prevent AI-generated hallucinations:
- **No fabricated NIC descriptions:** `src/data/industryCodes.json` explicitly sets `datasetLoaded: false` and `codes: {}`. Valid 5-digit industry codes (such as `17110` in `L17110MH1973PLC019786`) resolve to `confidence: 'unrecognized_in_dataset'` (`PARTIALLY_DECODABLE`) rather than invented activity text.
- **Uncertain classifications quarantined:** Secondary-only codes (`FLC`, `GAP`, `GAT`, `ULT`, `TS`, `CG`, `UK`, `LA`) are stored under `uncertainCodes` in `companyTypes.json` and `stateCodes.json` instead of being promoted as verified MCA mappings.
- **Pre-commit accuracy corrections:**
  - Incorporation year and ROC serial number were downgraded from `"Verified"` to `"Structurally Valid"` (`confidence: 'structurally_valid'`).
  - `"ROC Mumbai / Pune / Nagpur"` was removed from `MH` in `src/data/stateCodes.json` because a CIN state code does not encode a specific city ROC office.
  - Features copy was refined in Milestone 09.1 to replace `"verified MCA categories"` with `"recognized company classification codes"` and `"state/ROC jurisdiction"` with `"state or UT code"`.
- **LLPIN vs. CIN separation:** `validateLlpin()` and `BulkChecker.tsx` explicitly report `Listing: Not applicable`, `State: Not encoded`, `Year: Not encoded`, and `Classification: Not applicable` for LLPINs.

---

## 4. Why Deterministic Validation Is Used
- **Reproducibility:** Given the same input, `decodeCin()`, `validateLlpin()`, and `checkBulkIdentifiers()` always return identical, auditable results.
- **Explainability:** Field-level error codes (`EMPTY_INPUT`, `INVALID_LENGTH`, `INVALID_LISTING_STATUS`, `FUTURE_INCORPORATION_YEAR`, `INVALID_LLPIN_LENGTH`, etc.) pinpoint the exact segment, expected format, and received value.
- **Offline Reliability & Privacy:** Zero external API calls or LLM inference at runtime; sensitive corporate lists stay in the user's browser.

---

## 5. Verification & Test Evidence
- **Unit & Integration Suites (8 files, 35 tests):**
  - `src/tests/cinParser.test.ts` (5 tests)
  - `src/tests/cinValidator.test.ts` (7 tests)
  - `src/tests/cinDecoder.test.ts` (4 tests)
  - `src/tests/errorHandler.test.ts` (2 tests)
  - `src/tests/llpinValidator.test.ts` (5 tests)
  - `src/tests/bulkChecker.test.ts` (3 tests)
  - `src/tests/App.test.tsx` (1 test)
  - `src/tests/FrontendIntegration.test.tsx` (8 tests)
- **TypeScript & Production Build:** Verified via `npx tsc -b --noEmit` and `npm run build` (`tsc -b && vite build`).

---

## 6. Implemented Functionality vs. Assumptions, Limitations & Future Work
- **Implemented:** Single CIN 6-segment decoder, separate LLPIN (`AAA-1234`) validator, mixed CIN+LLPIN bulk checker (up to 500 non-empty lines), duplicate & blank-line handling, and responsive UI.
- **Documented Assumptions:** `DEFAULT_MIN_YEAR = 1850` and `rocNumber !== '000000'` in `cinValidator.ts` are safe domain heuristics, not official MCA constants.
- **Known Limitations:** Live MCA registry verification is **not** implemented (`mcaRegistryVerified: false`); no official MoSPI NIC dataset is bundled (`datasetLoaded: false`).
- **Future Improvements:** Bundle official MoSPI NIC-2004/2008 subclass tables and optionally integrate authorized MCA Master Data APIs via a secure backend.
