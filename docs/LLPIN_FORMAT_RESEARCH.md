# LLPIN Format Research & Specification

**Project:** CINVERSE — Corporate Identity Intelligence Platform  
**Milestone:** 08 — LLPIN Research, Validation, and Mixed Bulk Checker  
**Scope:** Structural and normalization specification for the Indian **Limited Liability Partnership Identification Number (LLPIN)** issued by the Ministry of Corporate Affairs (MCA), Government of India.

---

## 1. Overview of the Indian LLPIN

The **Limited Liability Partnership Identification Number (LLPIN)** is a unique identifier assigned by the **Ministry of Corporate Affairs (MCA)** (`https://www.mca.gov.in`) to every Limited Liability Partnership (LLP) registered in India under the **Limited Liability Partnership Act, 2008**.

> [!IMPORTANT]
> **Format Validation vs. Legal Existence:**
> Passing LLPIN format validation (`^[A-Z]{3}-[0-9]{4}$`) **only** confirms that a string matches the MCA structural pattern. It **does not** establish that an LLP is currently registered, active, or compliant with the MCA.

---

## 2. Structural Format (`AAA-1234`)

An LLPIN consists of **7 alphanumeric characters** plus **1 mandatory hyphen delimiter** (8 characters total):

```text
[Positions 1–3] [Position 4] [Positions 5–8]
      AAA            -            1234
```

**Canonical Regex:**
```regex
^[A-Z]{3}-[0-9]{4}$
```

| Segment | 1-Based Positions | Length | Character Type | Meaning |
| :--- | :--- | :--- | :--- | :--- |
| **Alphabetic Prefix** | 1–3 | 3 | Uppercase ASCII letters (`A–Z`) | Sequential alphabetic series assigned chronologically upon LLP incorporation (e.g., `AAA`, `AAB`, `AAS`). |
| **Delimiter** | 4 | 1 | Hyphen (`-`) | Mandatory separator between prefix and serial number. |
| **Numeric Serial** | 5–8 | 4 | Numeric digits (`0–9`) | Four-digit sequential registration number. |

---

## 3. Crucial Distinction: LLPIN vs. CIN

Unlike the 21-character **Corporate Identification Number (CIN)**, an **LLPIN is a sequential index and does not encode corporate metadata**:

| Attribute | CIN (21 characters) | LLPIN (`AAA-1234`) |
| :--- | :--- | :--- |
| **Entity Type** | Company (Companies Act, 1956 / 2013) | Limited Liability Partnership (LLP Act, 2008) |
| **Listing Status** | Encoded at Position 1 (`L` / `U`) | **Not applicable** |
| **Industry / NIC Code** | Encoded at Positions 2–6 | **Not encoded** |
| **State / Jurisdiction** | Encoded at Positions 7–8 | **Not encoded** |
| **Incorporation Year** | Encoded at Positions 9–12 | **Not encoded** |
| **Company Classification** | Encoded at Positions 13–15 | **Not applicable** (Entity type is LLP) |
| **Lifecycle Stability** | Changes on listing/delisting, conversion, or state shift | Remains permanent even if name or registered office state changes |

CINVERSE must never fabricate or infer state, year, listing status, or company classification from an LLPIN.

---

## 4. Normalization & Validation Rules

1. **Outer Whitespace:** Trim leading and trailing whitespace (`rawInput.trim()`), preserving `rawInput` for auditability.
2. **Case Normalization:** Convert ASCII lowercase letters (`a–z`) to uppercase (`A–Z`).
3. **Strict Separator Check:** Require the hyphen at position 4 (`AAA-1234`). If a 7-character `AAA1234` string is entered without a hyphen, report `INVALID_LLPIN_LENGTH` / missing hyphen guidance rather than silently mutating structure.
4. **Character & Segment Checks:**
   - Reject empty input (`EMPTY_INPUT`).
   - Reject characters outside `[A-Z0-9-]` (`INVALID_LLPIN_CHARACTERS`).
   - Validate 3 leading letters (`INVALID_LLPIN_PREFIX`), hyphen at index 3 (`INVALID_LLPIN_SEPARATOR`), and 4 trailing digits (`INVALID_LLPIN_SERIAL`).

---

## 5. Sources & Limitations

- **Primary Authority:** Ministry of Corporate Affairs (MCA), Government of India (`https://www.mca.gov.in`) — LLP Act, 2008 / Form FiLLiP & Certificate of Incorporation specifications.
- **Secondary Corroboration:** Razorpay (`https://razorpay.com`), IncorpX (`https://incorpx.io`), IndiaFilings (`https://www.indiafilings.com`), Kanakkupillai (`https://www.kanakkupillai.com`).
- **Limitations:** Client-side validation cannot verify whether an LLPIN is active, struck off, converted, or unassigned in the live MCA Master Data registry.
