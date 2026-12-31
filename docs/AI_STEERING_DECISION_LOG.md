# CINVERSE — AI Steering Decision Log

This log documents verified engineering and architectural decisions made across Milestones 01–09 of CINVERSE. Every entry is grounded in the actual repository implementation and test suite. Genuine, unedited AI conversation exports belong in `ai-chats/`.

---

## Decision 01 — Deterministic Structural Validation Instead of AI-Generated Validation
1. **Initial requirement or problem:** Validate Indian 21-character CINs and 8-character LLPINs reliably without hallucinations or non-deterministic outputs.
2. **Decision taken:** Implemented pure TypeScript deterministic parsers, regex/positional validators, and static JSON dictionary lookups.
3. **Alternative considered:** Using an LLM or generative heuristic to infer CIN/LLPIN validity and industry meanings.
4. **Reason for the decision:** Legal/compliance identifiers require 100% reproducible, zero-latency, offline-capable validation with exact field-level error codes. LLMs can hallucinate nonexistent NIC activities or misclassify malformed strings.
5. **Relevant source files:** `src/engine/cinParser.ts`, `src/engine/cinValidator.ts`, `src/engine/llpinValidator.ts`
6. **Relevant tests or evidence:** `src/tests/cinParser.test.ts`, `src/tests/cinValidator.test.ts`, `src/tests/llpinValidator.test.ts`
7. **Remaining limitation:** Format validation cannot confirm live MCA registration (`mcaRegistryVerified: false`).

## Decision 02 — Separating CIN Parsing, Validation, and Decoding
1. **Initial requirement or problem:** Keep input normalization, structural slicing, semantic validation, and UI presentation modular and independently testable.
2. **Decision taken:** Split engine responsibilities into `cinParser.ts` (normalization + slicing), `cinValidator.ts` (segment rules + dictionary lookup), `cinDecoder.ts` (public entrypoint), `errorHandler.ts` (typed issues + source resolution), and `types.ts`.
3. **Alternative considered:** Combining parsing, validation, and rendering inside React components or a single monolithic function.
4. **Reason for the decision:** Enables isolated unit testing in Vitest without DOM dependencies and prevents business logic leakage into React components.
5. **Relevant source files:** `src/engine/cinParser.ts`, `src/engine/cinValidator.ts`, `src/engine/cinDecoder.ts`, `src/engine/errorHandler.ts`, `src/hooks/useCinValidation.ts`
6. **Relevant tests or evidence:** `src/tests/cinParser.test.ts`, `src/tests/cinValidator.test.ts`, `src/tests/cinDecoder.test.ts`, `src/tests/errorHandler.test.ts`
7. **Remaining limitation:** Validation rules are static TypeScript functions; dynamic rule configuration requires code changes.

## Decision 03 — Handling Unknown NIC Codes Without Inventing Descriptions
1. **Initial requirement or problem:** Positions 2–6 of a CIN hold a 5-digit NIC industry code across multiple historical MoSPI revisions (NIC-1998/2004/2008), and no official dataset is bundled.
2. **Decision taken:** Configured `src/data/industryCodes.json` with `datasetLoaded: false` and `codes: {}`. Valid 5-digit codes receive `confidence: 'unrecognized_in_dataset'`, a `UNRECOGNIZED_INDUSTRY_CODE` warning, and overall status `PARTIALLY_DECODABLE`.
3. **Alternative considered:** Hardcoding sample or LLM-guessed descriptions for common 5-digit numbers like `17110`.
4. **Reason for the decision:** Prevents fabricated corporate activity claims while allowing all other verified segments (`L`, `MH`, `1973`, `PLC`, `019786`) to decode cleanly.
5. **Relevant source files:** `src/data/industryCodes.json`, `src/engine/cinValidator.ts`
6. **Relevant tests or evidence:** `src/tests/cinDecoder.test.ts` (verifies `17110` has `label: null` and `confidence: 'unrecognized_in_dataset'`, plus `FORMAT_VALID` when an explicit NIC entry is injected via `options.industryCodes`).
7. **Remaining limitation:** Users see `"Not in dataset"` for industry descriptions until an official MoSPI NIC dataset is bundled.

## Decision 04 — Distinguishing Dictionary-Backed Recognition from Structural Validity
1. **Initial requirement or problem:** During Pre-Commit QA, incorporation year (`1973`) and ROC serial (`019786`) were initially labeled `"Verified"` alongside dictionary-backed codes (`L`, `PLC`).
2. **Decision taken:** Added `'structurally_valid'` to `MappingConfidence` in `types.ts` and updated `CinSegmentVisualizer.tsx` to render `"Structurally Valid"` for incorporation year and ROC serial, reserving `"Verified"`/`"Current"` for dictionary lookups. Also removed the unsupported `"ROC Mumbai / Pune / Nagpur"` string from `MH` in `stateCodes.json`.
3. **Alternative considered:** Leaving all passing segments labeled `"Verified"`.
4. **Reason for the decision:** Passing a 4-digit year range (`1850..currentYear`) or 6-digit non-zero serial check proves syntactic structure only, not registry verification; similarly, `MH` in a CIN encodes Maharashtra state only, not a specific city ROC office.
5. **Relevant source files:** `src/engine/types.ts`, `src/engine/cinValidator.ts`, `src/data/stateCodes.json`, `src/components/decoder/CinSegmentVisualizer.tsx`
6. **Relevant tests or evidence:** `src/tests/cinDecoder.test.ts`, `src/tests/FrontendIntegration.test.tsx` (asserts 2 `"Structurally Valid"` badges and absence of `"ROC Mumbai / Pune / Nagpur"`).
7. **Remaining limitation:** Minimum year `1850` and non-zero ROC `!== '000000'` remain domain heuristics rather than official MCA constants.

## Decision 05 — Handling Historical and Uncertain Jurisdiction Codes
1. **Initial requirement or problem:** State reorganizations (`OR`/`OD`, `UT`/`UA`/`UK`, `TG`/`TS`, `CT`/`CG`, `DD`/`DN`, `LA`) and rare classification codes (`FLC`, `GAP`, `GAT`, `ULT`) have uneven authoritative evidence.
2. **Decision taken:** Tagged `OR`, `UT`, `UA`, `DD`, `DN` as `status: "historical"` (emitting `HISTORICAL_STATE_CODE` warning without silently rewriting to modern codes), and isolated `TS`, `CG`, `UK`, `LA`, `FLC`, `GAP`, `GAT`, `ULT` in `uncertainCodes` (emitting `UNSUPPORTED_MAPPING`).
3. **Alternative considered:** Silently aliasing `OR` to `OD` or treating all secondary blog codes as verified.
4. **Reason for the decision:** Preserves audit accuracy for legacy CINs and avoids presenting unverified secondary codes as authoritative MCA mappings.
5. **Relevant source files:** `src/data/stateCodes.json`, `src/data/companyTypes.json`, `src/engine/cinValidator.ts`
6. **Relevant tests or evidence:** `src/tests/cinValidator.test.ts` (tests `FLC` as `uncertain` / `UNSUPPORTED_MAPPING`), `src/tests/cinDecoder.test.ts` (tests `OR` as `historical` with `HISTORICAL_STATE_CODE` warning).
7. **Remaining limitation:** Direct MCA V3 Master Data confirmation is needed before promoting `uncertainCodes`.

## Decision 06 — Implementing LLPIN Validation Separately from CIN Validation
1. **Initial requirement or problem:** Support Indian LLPIN (`AAA-1234`) validation alongside CIN without conflating the two legal identifier systems.
2. **Decision taken:** Created `src/engine/llpinValidator.ts` with `validateLlpin()` enforcing `^[A-Z]{3}-[0-9]{4}$` (8 characters including mandatory hyphen) and returning `entityType: 'LLP'`, `mcaRegistryVerified: false`.
3. **Alternative considered:** Extending `cinParser.ts` with LLPIN branches.
4. **Reason for the decision:** LLPIN is governed by the LLP Act, 2008 and does not encode listing status, NIC industry, state, year, or company classification. Keeping it separate prevents accidental cross-coupling.
5. **Relevant source files:** `src/engine/llpinValidator.ts`, `docs/LLPIN_FORMAT_RESEARCH.md`
6. **Relevant tests or evidence:** `src/tests/llpinValidator.test.ts` (5 tests covering valid, lowercase/whitespace, empty, missing hyphen `AAB1234`, bad prefix/separator/serial).
7. **Remaining limitation:** Cannot verify whether an LLPIN is active or allotted on `mca.gov.in`.

## Decision 07 — Detecting Mixed CIN and LLPIN Input
1. **Initial requirement or problem:** Bulk checker users paste mixed CINs, LLPINs, and malformed strings in one multiline input.
2. **Decision taken:** Implemented `detectIdentifierType()` in `src/engine/bulkChecker.ts` to route each normalized non-empty line to `CIN`, `LLPIN`, or `UNKNOWN`.
3. **Alternative considered:** Requiring users to tag each line manually or separate CIN and LLPIN textareas.
4. **Reason for the decision:** Meets the unified mixed-batch requirement while routing to the appropriate dedicated validator.
5. **Relevant source files:** `src/engine/bulkChecker.ts`
6. **Relevant tests or evidence:** `src/tests/bulkChecker.test.ts`
7. **Remaining limitation:** Ambiguous malformed strings that resemble neither format route to `UNKNOWN` (`UNRECOGNIZED_IDENTIFIER_FORMAT`).

## Decision 08 — Preserving Original Input and Line Numbers
1. **Initial requirement or problem:** Users submitting batches with whitespace, lowercase, or errors need to trace diagnostics back to their original lines.
2. **Decision taken:** `BulkIdentifierRow` stores 1-based `lineNumber`, unmodified `originalInput`, and `normalizedIdentifier`. Blank lines are skipped without shifting line numbers.
3. **Alternative considered:** Stripping blank lines before indexing or overwriting `originalInput` with uppercased text.
4. **Reason for the decision:** Exact line-number traceability is essential for compliance audits on large spreadsheets/lists.
5. **Relevant source files:** `src/engine/bulkChecker.ts`, `src/components/decoder/BulkChecker.tsx`
6. **Relevant tests or evidence:** `src/tests/bulkChecker.test.ts`
7. **Remaining limitation:** None for client-side line indexing.

## Decision 09 — Detecting Duplicates Without Silently Removing Records
1. **Initial requirement or problem:** Users may paste duplicate CINs or LLPINs (including mixed-case duplicates like `AAB-4321` and `aab-4321`).
2. **Decision taken:** Tracked normalized identifiers in a `Set<string>` inside `checkBulkIdentifiers()`, flagging subsequent occurrences with `isDuplicate: true` and a `Duplicate` badge while keeping every non-empty line in the output.
3. **Alternative considered:** Silently deduplicating input lines.
4. **Reason for the decision:** Silently dropping rows alters batch counts and can hide copy-paste errors in compliance workflows.
5. **Relevant source files:** `src/engine/bulkChecker.ts`, `src/components/decoder/BulkChecker.tsx`
6. **Relevant tests or evidence:** `src/tests/bulkChecker.test.ts` (verifies `duplicateCount` and `isDuplicate` on case-insensitive duplicates).
7. **Remaining limitation:** `validFormatCount` counts valid rows including duplicates, matching `totalProcessed`.

## Decision 10 — Correcting the Bulk Identifier Classification Edge Case
1. **Initial requirement or problem:** During the quality audit, `detectIdentifierType()` initially checked `includes('-') || length === 8` before `CIN`, causing random 8-character strings (`12345678`) to route to `LLPIN` and hyphenated 21-char CINs to misroute to `LLPIN`.
2. **Decision taken:** Reordered `detectIdentifierType()` to check 21-character / `[LU][0-9]` CIN candidates first, then scope `LLPIN` to hyphenated tokens (`<= 12` chars), 7-char `^[A-Z]{3}[0-9]{4}$`, or 8-char `^[A-Z]{3}` prefixes, routing random 8-char tokens to `UNKNOWN`.
3. **Alternative considered:** Leaving random 8-char strings routed to `LLPIN`.
4. **Reason for the decision:** Calling `"12345678"` an `LLPIN` misleads users; `UNKNOWN` (`UNRECOGNIZED_IDENTIFIER_FORMAT`) is accurate.
5. **Relevant source files:** `src/engine/bulkChecker.ts`
6. **Relevant tests or evidence:** `src/tests/bulkChecker.test.ts` (explicitly tests `12345678`, `AAB4321`, `AAB-4321`, and arbitrary text).
7. **Remaining limitation:** None for the supported formats.

## Decision 11 — Adding the 500-Line Batch Safety Limit
1. **Initial requirement or problem:** Pasting thousands of lines into a browser table could freeze the UI.
2. **Decision taken:** Added `MAX_BULK_LINES = 500` in `src/engine/bulkChecker.ts` with `truncated`, `totalNonEmptyLines`, and `maxBatchLimit` fields, plus an explicit amber notice in `BulkChecker.tsx`.
3. **Alternative considered:** Allowing unbounded synchronous rendering or adding virtualized scrolling dependencies.
4. **Reason for the decision:** Protects UI responsiveness with zero extra dependencies while transparently informing the user when truncation occurs.
5. **Relevant source files:** `src/engine/bulkChecker.ts`, `src/components/decoder/BulkChecker.tsx`
6. **Relevant tests or evidence:** `src/tests/bulkChecker.test.ts` (tests 505-line batch truncation).
7. **Remaining limitation:** Batches over 500 non-empty lines must be split by the user.

## Decision 12 — Testing Invalid Inputs and Very Long Inputs
1. **Initial requirement or problem:** Ensure malformed, empty, whitespace-only, and very long inputs never crash the UI, never lose user input, and never overflow layouts.
2. **Decision taken:** Added `break-all` wrapping and `max-w-[14rem]` constraints in `ValidationStatus.tsx` and `BulkChecker.tsx`, preserved user input on failure, and added automated tests for empty, invalid, and 120-character single-CIN / 505-line bulk inputs.
3. **Alternative considered:** Hard-capping `<input maxLength={21}>` (rejected because it silently truncates pasted strings instead of explaining length errors).
4. **Reason for the decision:** Preserving pasted input and explaining exact length mismatches (`120/21` → `INVALID_LENGTH`) provides superior UX.
5. **Relevant source files:** `src/components/decoder/CinInput.tsx`, `src/components/decoder/ValidationStatus.tsx`, `src/components/decoder/BulkChecker.tsx`
6. **Relevant tests or evidence:** `src/tests/FrontendIntegration.test.tsx`, `src/tests/cinParser.test.ts`, `src/tests/bulkChecker.test.ts`
7. **Remaining limitation:** Live Chrome DevTools rendering was unavailable in the build environment (`DevToolsActivePort` ENOENT); UI checks ran in `jsdom`.
