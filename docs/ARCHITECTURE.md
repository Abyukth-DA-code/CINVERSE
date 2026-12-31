# CINVERSE — Engine & Application Architecture

**Project:** CINVERSE — Corporate Identity Intelligence Platform  
**Status:** Updated to reflect Milestones 01–09 implementation

This document describes the implemented architecture of CINVERSE, clearly distinguishing **implemented functionality** from **documented assumptions**, **known limitations**, and **future improvements**.

---

## 1. End-to-End Processing Pipeline

```text
Raw User Input (Single CIN or Multiline Batch)
   │
   ▼
[1. Input Normalization]
   ├── Single CIN: normalizeCinInput() — trim outer spaces, uppercase ASCII, preserve originalInput
   └── Bulk Batch: split lines, ignore blank lines, trim + uppercase per non-empty line
   │
   ▼
[2. Identifier Detection]  (Bulk Checker: detectIdentifierType())
   ├── 21-char or [LU][0-9] (len >= 10) ──▶ CIN
   ├── Hyphenated (len <= 12), 7-char ^[A-Z]{3}[0-9]{4}$, or 8-char ^[A-Z]{3} ──▶ LLPIN
   └── Otherwise ──▶ UNKNOWN (UNRECOGNIZED_IDENTIFIER_FORMAT)
   │
   ▼
[3. Deterministic Validation]
   ├── CIN: parseCin() + validateCin() (6 positional checks + dictionary lookups)
   └── LLPIN: validateLlpin() (8-char AAA-1234 prefix, hyphen, serial checks)
   │
   ▼
[4. Segment Decoding & Confidence Tagging]
   ├── CIN: Decodes 6 segments independently (supports PARTIALLY_DECODABLE)
   └── LLPIN: Entity type = LLP; CIN-specific fields marked Not applicable / Not encoded
   │
   ▼
[5. Result Presentation]
   ├── Hooks: useCinValidation.ts, useBulkChecker.ts
   └── UI: Single CIN Decoder (#decoder) & Bulk CIN + LLPIN Checker (#bulk-checker)
```

---

## 2. Separation of Concerns

| Layer | Directory | Responsibility |
| :--- | :--- | :--- |
| **Pure Validation & Decoding Engine** | `src/engine/` | Deterministic TypeScript logic (`cinParser.ts`, `cinValidator.ts`, `cinDecoder.ts`, `llpinValidator.ts`, `bulkChecker.ts`, `errorHandler.ts`, `types.ts`). Zero React or DOM imports. |
| **Source-Backed Data Dictionaries** | `src/data/` | Static JSON lookups (`listingStatus.json`, `stateCodes.json`, `companyTypes.json`, `industryCodes.json`, `dataSources.json`) with provenance and confidence metadata. |
| **React Integration Hooks** | `src/hooks/` | Thin state-management adapters (`useCinValidation.ts`, `useBulkChecker.ts`) calling engine functions on explicit submission. |
| **Presentation Components** | `src/components/` | Pure UI components (`layout/`, `landing/`, `decoder/`) that render decoded models, confidence badges, diagnostics, and mandatory MCA disclaimers. |
| **Automated Test Suites** | `src/tests/` | 8 Vitest test files (35 tests) covering engine modules, edge cases, and React UI integration. |

---

## 3. Data Dictionary Design

- **`listingStatus.json`**: Verified codes `L` (Listed) and `U` (Unlisted).
- **`stateCodes.json`**:
  - `codes`: 33 `current` state/UT codes and 5 `historical` codes (`OR`, `UT`, `UA`, `DD`, `DN`) with `historicalNote`. Historical codes are never silently rewritten to modern aliases.
  - `uncertainCodes`: `TS`, `CG`, `UK`, `LA` flagged as uncertain rather than promoted as authoritative.
- **`companyTypes.json`**:
  - `codes`: 8 supported codes (`PLC`, `PTC`, `OPC`, `GOI`, `SGC`, `NPL`, `ULL`, `FTC`).
  - `uncertainCodes`: `FLC`, `GAP`, `GAT`, `ULT` flagged as secondary/unverified.
- **`industryCodes.json`**:
  - `datasetLoaded: false`, `codes: {}`. Valid 5-digit industry codes are reported as `unrecognized_in_dataset` (`PARTIALLY_DECODABLE`) without fabricated descriptions.
- **`dataSources.json`**: Authoritative (`mca-portal`, `mospi-nic`) and secondary references.

---

## 4. Implemented Functionality vs. Assumptions & Limitations

### Implemented Functionality
- Single CIN normalization, 6-segment structural validation, partial decoding, confidence tagging (`verified`, `current`, `structurally_valid`, `historical`, `uncertain`, `unrecognized_in_dataset`, `unsupported`, `invalid`), and field-level diagnostics.
- Separate 8-character `AAA-1234` LLPIN validator (`validateLlpin`).
- Mixed CIN + LLPIN multiline bulk checker (`checkBulkIdentifiers`) with `MAX_BULK_LINES = 500` safety cap, blank-line ignoring, line-number preservation, duplicate flagging, and 5 summary metrics.

### Documented Assumptions (Heuristics)
- Minimum incorporation year `1850` (`DEFAULT_MIN_YEAR`) in `cinValidator.ts` is a historical domain heuristic aligned with early Indian corporate legislation, not an official MCA constant.
- Rejecting ROC serial `000000` in `cinValidator.ts` is a domain heuristic (serials normally begin at `000001`), not an official published MCA regex rule.

### Known Limitations
- **No live MCA verification:** `mcaRegistryVerified` is strictly `false`. Format validity never confirms a company or LLP is registered or active on `mca.gov.in`.
- **No bundled NIC dataset:** 5-digit NIC industry descriptions are not bundled (`industryCodes.json` has `datasetLoaded: false`).
- **Batch size cap:** Bulk processing caps UI batches at 500 non-empty lines (`MAX_BULK_LINES`) to maintain responsiveness.

### Future Improvements
- Bundle an official MoSPI NIC-2004 / NIC-2008 subclass dataset (with concordance) into `src/data/industryCodes.json`.
- Optional server-side proxy integration if authorized MCA Master Data API access becomes available.
