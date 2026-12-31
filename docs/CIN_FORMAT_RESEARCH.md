# CIN Format Research & Specification

**Project:** CINVERSE — Corporate Identity Intelligence Platform  
**Milestone:** 02 — CIN Format Research and Data Specification  
**Scope:** Structural, semantic, and validation specification for the Indian 21-character Corporate Identification Number (CIN) issued by the Ministry of Corporate Affairs (MCA), Government of India.

---

## 1. Overview of the Indian CIN

The **Corporate Identification Number (CIN)** is a 21-character alphanumeric identifier assigned by the Registrar of Companies (ROC) under the **Ministry of Corporate Affairs (MCA)** (`https://www.mca.gov.in`) to companies incorporated in India under the Companies Act, 1956 / Companies Act, 2013.

> [!IMPORTANT]
> **Format Validation vs. Legal Existence:**
> Passing structural and dictionary validation against this specification **only** establishes that a string conforms to the 21-character CIN format and uses known structural codes. It **does not** establish that a company is currently registered, active, compliant, or listed with the MCA or any stock exchange. Authoritative entity verification requires querying the live MCA Master Data registry (`https://www.mca.gov.in`).

### 1.1 Canonical Pattern

```text
[Position 1] [Positions 2–6] [Positions 7–8] [Positions 9–12] [Positions 13–15] [Positions 16–21]
     L           17110             MH              1973              PLC              019786
```

**Canonical Regex (Structural):**
```regex
^[LU][0-9]{5}[A-Z]{2}[0-9]{4}[A-Z]{3}[0-9]{6}$
```
*(Note: The structural regex validates character classes and segment lengths only. Semantic validation against verified state codes, incorporation year bounds, and classification codes must be performed separately.)*

---

## 2. Position-by-Position Breakdown

| Segment | 1-Based Positions | 0-Based Slice | Length | Character Type | Meaning |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **1. Listing Status** | 1 | `0..1` | 1 | Alphabetic (`L` or `U`) | Whether the company's securities are listed on a recognized stock exchange (`L`) or unlisted (`U`). |
| **2. Industry / Activity Code** | 2–6 | `1..6` | 5 | Numeric (`00000`–`99999`) | 5-digit National Industrial Classification (NIC) code reflecting the primary economic activity at incorporation. |
| **3. State / Jurisdiction Code** | 7–8 | `6..8` | 2 | Alphabetic (`A–Z`) | Two-letter code of the Indian State or Union Territory of the ROC where the registered office is situated. |
| **4. Incorporation Year** | 9–12 | `8..12` | 4 | Numeric (`YYYY`) | Four-digit calendar year of incorporation. |
| **5. Company Classification** | 13–15 | `12..15` | 3 | Alphabetic (`A–Z`) | Three-letter code denoting legal structure / ownership category (e.g., `PLC`, `PTC`, `OPC`). |
| **6. ROC Registration Number** | 16–21 | `15..21` | 6 | Numeric (`000000`–`999999`) | Six-digit zero-padded sequential registration number assigned by the respective ROC. |

### 2.1 Segment Details

#### Position 1 — Listing Status
- **`L`**: Listed company (shares/securities listed on a recognized Indian stock exchange).
- **`U`**: Unlisted company.
- **Dynamic note:** If an unlisted company lists or a listed company delists, MCA updates the first character of its CIN accordingly.

#### Positions 2–6 — Industry / Activity Code (NIC)
- Represents a 5-digit **National Industrial Classification (NIC)** subclass code published by the **Ministry of Statistics and Programme Implementation (MoSPI)** (`https://www.mospi.gov.in`).
- **Critical versioning nuance:** The MCA embeds the NIC code from the NIC revision active at the time of incorporation (e.g., NIC-1998, NIC-2004, or NIC-2008) and generally does **not** retroactively renumber existing CINs when MoSPI releases a new NIC revision.
- Therefore, an identical 5-digit code can carry different meanings depending on the incorporation year, and **not every 5-digit numeric string (`00000`–`99999`) is a valid NIC activity code**. Without a verified NIC reference dataset (which is outside Milestone 02), the engine must treat positions 2–6 as a *syntactically valid 5-digit industry code* whose semantic activity description requires a verified NIC lookup table.

#### Positions 7–8 — State / Jurisdiction Code
- Identifies the State or Union Territory of the Registrar of Companies (ROC) jurisdiction.
- **Historical & Bifurcation Nuance:** State reorganizations (e.g., Andhra Pradesh / Telangana in 2014; Jammu & Kashmir / Ladakh in 2019; Dadra and Nagar Haveli and Daman and Diu merger in 2020) and state renaming (Orissa → Odisha, Uttaranchal → Uttarakhand) produced multiple historical vs. modern codes (`OR` vs `OD`, `TG` vs `TS`, `CT` vs `CG`, `UT`/`UA` vs `UK`). Legacy CINs may retain older codes.

#### Positions 9–12 — Incorporation Year
- 4-digit year (`YYYY`) of incorporation.
- Must be a plausible historical or current year (e.g., Companies Act predecessors in India date back to the mid-19th century, such as Joint Stock Companies Act, 1850 / 1857 / 1866 / 1913 / 1956 / 2013). Future years relative to the current calendar year are invalid.

#### Positions 13–15 — Company Classification Code
- 3-letter MCA category/sub-category code such as `PLC` (Public Limited Company), `PTC` (Private Limited Company), `OPC` (One Person Company), `GOI` (Government of India Company), `SGC` (State Government Company), `NPL` (Not-for-Profit License / Section 8 Company), `ULL` (Public Company with Unlimited Liability), `FTC` (Subsidiary of a Foreign Company), etc.
- See `docs/CLASSIFICATION_SOURCES.md` for verified vs. historical/uncertain classification mappings.

#### Positions 16–21 — ROC Registration Number
- 6-digit zero-padded registration serial number issued by the ROC (e.g., `019786`).
- All-zero `000000` should be flagged as suspicious/invalid unless proven otherwise by an authoritative MCA dataset, as ROC serial numbers start at `000001`.

---

## 3. Validation Rules

### 3.1 Input Normalization
1. **Empty / Whitespace-only input:** Reject immediately with a dedicated `EMPTY_INPUT` error.
2. **Leading and trailing whitespace:** Trim leading and trailing whitespace before length and character checks; record both `rawInput` and `normalizedInput` in the result model so the UI can surface what was normalized.
3. **Internal whitespace / separators:** Reject (do not silently strip internal spaces or hyphens unless explicitly configured, as canonical CINs contain no separators).
4. **Case normalization:** Convert lowercase ASCII letters (`a–z`) to uppercase (`A–Z`) during normalization, and record whether case normalization occurred.

### 3.2 Structural & Semantic Rules

| Check | Rule | Error / Diagnostic Category |
| :--- | :--- | :--- |
| **Length check** | Normalized string must be exactly `21` characters. | `INVALID_LENGTH` (Invalid CIN structure) |
| **Allowed characters** | Only ASCII uppercase letters `A–Z` and digits `0–9`. | `INVALID_CHARACTERS` (Invalid CIN structure) |
| **Segment structure** | Must match `^[A-Z][0-9]{5}[A-Z]{2}[0-9]{4}[A-Z]{3}[0-9]{6}$` (and specifically `[LU]` at pos 1). | `INVALID_SEGMENT_STRUCTURE` (Invalid CIN structure) |
| **Listing status (pos 1)** | Must be `L` or `U`. | `INVALID_LISTING_STATUS` (Invalid CIN structure) |
| **Industry code (pos 2–6)** | Must be 5 ASCII digits. Semantic lookup marked `unverified` if no NIC dataset is loaded. | `UNVERIFIED_INDUSTRY_CODE` (Diagnostic / Partial decode) |
| **State code (pos 7–8)** | Must be 2 ASCII letters; checked against verified MCA state/UT dictionary. | `UNRECOGNIZED_STATE_CODE` (Structurally valid, unsupported mapping) |
| **Incorporation year (pos 9–12)** | Must be 4 ASCII digits; `year <= currentYear` and `year >= 1850` (lower bound configurable). | `FUTURE_INCORPORATION_YEAR` / `INVALID_INCORPORATION_YEAR` |
| **Classification code (pos 13–15)** | Must be 3 ASCII letters; checked against verified MCA classification dictionary. | `UNSUPPORTED_CLASSIFICATION_CODE` (Structurally valid, unsupported mapping) |
| **ROC number (pos 16–21)** | Must be 6 ASCII digits; `000000` rejected as invalid serial number. | `INVALID_ROC_NUMBER` |

### 3.3 Five-Way Status Distinction

The CINVERSE engine must explicitly distinguish between five distinct states:

1. **Invalid CIN Structure (`INVALID_STRUCTURE`)**:
   - Fails length (≠ 21), character set, or segment-type rules (e.g., digits where letters are expected, or position 1 not in `{L, U}`).
2. **Structurally Valid CIN with Unsupported Mapping (`UNSUPPORTED_MAPPING`)**:
   - Matches the 21-character structural pattern, but one or more dictionary codes (e.g., state code `XX` or classification code `XYZ`) are not present in the verified lookup tables.
3. **Partially Decodable CIN (`PARTIALLY_DECODABLE`)**:
   - Some segments are decoded with high confidence (e.g., listing status, state, year, classification), while others (such as the 5-digit NIC industry code without a loaded NIC dictionary, or a historical/uncertain state alias) cannot be definitively resolved.
4. **CIN Format Validation Only (`FORMAT_VALID`)**:
   - All structural rules and verified dictionary lookups pass, producing a complete structural decode—**strictly scoped to format and code-table validity**.
5. **Official MCA Registry Verification (`MCA_VERIFIED` — Out of Scope for Client-Only Engine)**:
   - Requires live verification against the MCA Master Data service (`mca.gov.in`). Client-side CINVERSE must never fabricate or simulate this state.

---

## 4. Edge Cases

1. **Legacy State Codes:** Companies incorporated before state bifurcations or renamings (e.g., `AP` for Hyderabad companies incorporated before 2014, `OR` vs `OD`, `TG` vs `TS`, `CT` vs `CG`, `UT`/`UA` vs `UK`, `DD`/`DN` prior to the 2020 UT merger).
2. **NIC Revision Mismatch:** A 1973 or 1995 company carries an NIC code from an older classification standard (NIC-1987/1998/2004), not NIC-2008.
3. **Historic Incorporation Years:** Pre-1956 companies (e.g., late 1800s or early 1900s) exist in MCA records under earlier Companies Acts; setting a naive lower bound like `1956` would falsely reject legitimate heritage companies.
4. **Company Conversions & Relocations:** Converting from `PTC` to `PLC`, listing (`U` → `L`), or shifting registered office state updates the CIN; old documents may still reference a company's previous CIN.
5. **Non-Company MCA Identifiers (LLPIN / FCRN):**
   - **LLPIN** (Limited Liability Partnership Identification Number) is **7 characters** (e.g., `AAA-1234`), not a 21-character CIN.
   - **FCRN** (Foreign Company Registration Number) is **6 characters** (e.g., `F01234`), not a 21-character CIN.
   - The validator should reject these cleanly as invalid CINs (and may optionally note length mismatch).

---

## 5. Worked Example Analysis: `L17110MH1973PLC019786`

> [!NOTE]
> **Verification Disclaimer:** The breakdown below is a **structural and dictionary decode** of `L17110MH1973PLC019786`. Live MCA registry status has **not** been queried by the CINVERSE engine, and format validity does not itself prove current active registration.

### 5.1 Segment Breakdown

| Segment | Value | Decoded Meaning | Confidence / Status |
| :--- | :--- | :--- | :--- |
| **Listing Status (Pos 1)** | `L` | Listed on a recognized stock exchange | Verified |
| **Industry Code (Pos 2–6)** | `17110` | 5-digit NIC industry code (historically associated with preparation/spinning/weaving of textiles under pre-2008 NIC; requires NIC versioned lookup table for authoritative label) | Syntactically valid; semantic label depends on NIC revision |
| **State Code (Pos 7–8)** | `MH` | Maharashtra (ROC Mumbai / Pune / Nagpur jurisdiction) | Verified |
| **Incorporation Year (Pos 9–12)** | `1973` | Incorporated in 1973 | Valid (`1850 <= 1973 <= currentYear`) |
| **Company Classification (Pos 13–15)** | `PLC` | Public Limited Company | Verified |
| **ROC Registration No. (Pos 16–21)** | `019786` | Sequential ROC registration number `019786` | Valid 6-digit non-zero serial |

### 5.2 Target Application Representation (JSON Model)

```json
{
  "rawInput": "L17110MH1973PLC019786",
  "normalizedInput": "L17110MH1973PLC019786",
  "validationStatus": "FORMAT_VALID",
  "mcaRegistryVerified": false,
  "isValidFormat": true,
  "segments": {
    "listingStatus": {
      "code": "L",
      "label": "Listed",
      "status": "VERIFIED"
    },
    "industryCode": {
      "code": "17110",
      "label": null,
      "status": "UNVERIFIED_DATASET",
      "note": "5-digit NIC code; semantic lookup requires a verified versioned NIC reference dataset."
    },
    "stateCode": {
      "code": "MH",
      "label": "Maharashtra",
      "status": "VERIFIED"
    },
    "incorporationYear": {
      "code": "1973",
      "year": 1973,
      "status": "VERIFIED"
    },
    "companyClassification": {
      "code": "PLC",
      "label": "Public Limited Company",
      "status": "VERIFIED"
    },
    "rocNumber": {
      "code": "019786",
      "status": "VERIFIED"
    }
  },
  "diagnostics": []
}
```

---

## 6. Research Limitations

1. **No Official Public MCA Static Codebook API:** The Ministry of Corporate Affairs (`mca.gov.in`) documents CIN structure across help guides and Master Data portals, but does not publish a single canonical machine-readable JSON/CSV schema of all historical classification codes and state aliases.
2. **NIC Dataset Volume & Versioning:** A complete 5-digit NIC lookup requires ingesting official MoSPI NIC-2004 and NIC-2008 (plus concordance) tables (~1,300+ subclasses in NIC-2008 alone) and is deferred to a dedicated data milestone.
3. **No Live Registry Access:** Client-side decoding cannot verify whether a CIN is active, struck off, amalgamated, or fictitious.
