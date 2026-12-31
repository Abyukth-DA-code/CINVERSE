# CINVERSE — Technical Interview Preparation (20 Questions & Answers)

Designed for clear, accurate explanation in a technical or product interview.

---

### 1. What is a CIN?
A **Corporate Identification Number (CIN)** is a 21-character alphanumeric identifier assigned by India's Ministry of Corporate Affairs (MCA) to companies incorporated under the Companies Act. It encodes six segments: listing status, 5-digit industry code, state/UT code, incorporation year, company classification, and a 6-digit ROC serial number.

### 2. What is an LLPIN?
A **Limited Liability Partnership Identification Number (LLPIN)** is an 8-character identifier (`AAA-1234`, i.e., 3 uppercase letters, a hyphen, and 4 digits) assigned by the MCA to Limited Liability Partnerships registered under the LLP Act, 2008.

### 3. How does CIN decoding work in CINVERSE?
`decodeCin()` runs a deterministic pipeline: it trims outer whitespace and uppercases letters (`normalizeCinInput`), slices the 21 characters into 6 segments (`parseCin`), validates each segment's structure and bounds (`validateCin`), and matches supported codes against static JSON dictionaries in `src/data/`.

### 4. Why is LLPIN different from CIN?
Unlike a CIN, an LLPIN is purely a sequential registration index. It **does not encode** listing status, industry code, state/UT, incorporation year, or company classification. That is why CINVERSE marks those fields as `Not applicable` or `Not encoded` for LLPINs.

### 5. What is deterministic validation?
Deterministic validation means the same input always produces the exact same output using explicit rules (length checks, character classes, year bounds, and verified lookup tables) with zero randomness or probabilistic guessing.

### 6. Why not use an LLM for structural validation?
An LLM is probabilistic, slower, requires network/API costs, and can hallucinate valid formats or invent NIC industry descriptions. For compliance identifiers like CIN and LLPIN, deterministic TypeScript rules guarantee 100% reproducible results, exact field-level error codes, and offline privacy.

### 7. How are unknown NIC codes handled?
CINVERSE sets `datasetLoaded: false` in `src/data/industryCodes.json` because no official MoSPI NIC subclass dataset is bundled yet. Valid 5-digit numeric codes (like `17110`) are marked `unrecognized_in_dataset`, emit a `UNRECOGNIZED_INDUSTRY_CODE` warning, and produce a `PARTIALLY_DECODABLE` result so all other segments still decode honestly.

### 8. How are duplicates handled in the Bulk Checker?
Duplicates are detected case-insensitively after trimming whitespace (e.g., `aab-4321` and `AAB-4321` both normalize to `AAB-4321`). Subsequent occurrences are flagged with `isDuplicate: true` and a `Duplicate` badge, while **keeping every non-empty line** in the output so no user data is silently dropped.

### 9. What is the 500-line limit in the Bulk Checker?
`MAX_BULK_LINES = 500` in `src/engine/bulkChecker.ts` caps how many non-empty lines are rendered in a single browser batch. If a user pastes more than 500 non-empty lines, CINVERSE processes the first 500 safely and displays a clear truncation notice so the UI never freezes.

### 10. How are errors generated and structured?
`src/engine/errorHandler.ts` builds typed `EngineIssue` objects containing `code` (e.g., `INVALID_LENGTH`), `severity` (`error` or `warning`), `segment`, `message`, `actualValue`, and `expected`. This lets the UI display actionable guidance and accessible `role="alert"` announcements.

### 11. How is the application tested?
CINVERSE uses **Vitest** and **React Testing Library** (`jsdom`) across 8 test files (35 tests): 6 engine unit-test files (`cinParser`, `cinValidator`, `cinDecoder`, `errorHandler`, `llpinValidator`, `bulkChecker`) and 2 React integration test files (`App.test.tsx`, `FrontendIntegration.test.tsx`).

### 12. What happens when the input is malformed?
Malformed inputs are never marked valid. Depending on the failure, `parseCin` or `validateCin` returns `INVALID_STRUCTURE` with specific errors (like `EMPTY_INPUT`, `INVALID_LENGTH`, `INVALID_CHARACTERS`, or segment-level errors) while preserving the user's original input so they can fix it.

### 13. What are the architecture's main advantages?
1. **Strict separation of concerns:** Pure TypeScript engine (`src/engine/`) has zero React/DOM dependencies.
2. **Testability:** Engine logic runs in milliseconds without a browser.
3. **Extensibility:** Adding an official NIC dataset later only requires updating `src/data/industryCodes.json` without rewriting UI components.

### 14. What are the current limitations?
1. **No live MCA verification:** Format validity never proves a company or LLP is registered or active on `mca.gov.in` (`mcaRegistryVerified: false`).
2. **No bundled NIC dataset:** 5-digit NIC descriptions are not bundled yet.
3. **Domain heuristics:** Minimum year `1850` and non-zero ROC serial `!== '000000'` are safe domain heuristics, not official MCA constants.

### 15. What would be improved in a production system?
In a full production deployment, we would bundle the official MoSPI NIC-2004/2008 subclass dataset (with concordance tables), add a secure backend proxy to authorized MCA Master Data APIs for live registration checks, and add CSV/Excel export for bulk compliance reports.

### 16. How does mixed identifier detection decide between CIN and LLPIN?
`detectIdentifierType()` in `src/engine/bulkChecker.ts` checks 21-character or `[LU][0-9]` (`length >= 10`) strings as `CIN` first; then hyphenated short strings (`<= 12` chars), 7-char `^[A-Z]{3}[0-9]{4}$` (missing hyphen), or 8-char `^[A-Z]{3}` prefixes as `LLPIN`; and routes anything else (like `12345678`) to `UNKNOWN`.

### 17. Why does CINVERSE distinguish "Verified", "Current", "Structurally Valid", and "Historical"?
Dictionary-backed codes (`L`, `PLC`, `MH`) are verified against our sourced dictionaries (`Verified` / `Current`), whereas incorporation year (`1973`) and ROC serial (`019786`) can only be checked for numeric format/range (`Structurally Valid`). Legacy state codes (`OR`, `UT`, `UA`, `DD`, `DN`) are tagged `Historical` with a warning rather than silently rewritten.

### 18. Why wasn't `maxLength={21}` put on the CIN input field?
If an HTML input had `maxLength={21}`, pasting a 25-character or 120-character string would silently chop off the extra characters. Allowing unrestricted input lets the `0/21` counter turn red (`120/21`) and lets the engine explain the exact `INVALID_LENGTH` error.

### 19. How are accessibility and reduced motion handled?
CINVERSE includes a keyboard `"Skip to CIN decoder"` link, `Escape`-key mobile menu dismissal, `:focus-visible` outlines, `aria-live="polite"` status updates, `role="alert"` on validation errors, `role="note"` on MCA disclaimers, and `@media (prefers-reduced-motion: reduce)` CSS rules.

### 20. How is React performance protected during typing?
Validation runs on explicit form submission (not on every keystroke), `useCinValidation` and `useBulkChecker` memoize callbacks with `useCallback`, and static landing sections and decoded result panels are wrapped in `React.memo` so typing in the input doesn't re-render unrelated components.
