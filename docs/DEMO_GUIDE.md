# CINVERSE — 5-Minute Demonstration Guide

Target audience: Chartered Accountants, Legal Counsel, Business Owners, Corporate Compliance Professionals, and Technical Evaluators.

---

## 1. Product Positioning (30 seconds)
- Show the Hero section: **"Decode Corporate Identities with Precision."**
- Highlight the 3D-inspired **21-Character CIN Anatomy** (`L | 17110 | MH | 1973 | PLC | 019786`) explaining each segment's role.
- Point out the two independent workbenches: **Single CIN Decoder** and **Bulk CIN + LLPIN Checker**.

## 2. Single CIN Decoder Walkthrough (90 seconds)
1. Click **Example format: L17110MH1973PLC019786**.
2. Show the **Partially Decodable** status badge and explain why:
   - `L` (Listed) and `PLC` (Public Limited Company) are **Verified** against MCA classifications.
   - `MH` (Maharashtra) is **Current**.
   - `1973` and `019786` are **Structurally Valid** (format-checked, not registry-checked).
   - `17110` is **Not in dataset** (no fabricated NIC description).
3. Point out the **MCA Disclaimer**: format validation does not confirm registration or active status.
4. Enter an invalid input (e.g., `INVALID_CIN`) and click **Decode CIN** to show exact field-level error codes (`INVALID_LENGTH`, `INVALID_CHARACTERS`), then click **Reset**.

## 3. Bulk CIN + LLPIN Checker Walkthrough (90 seconds)
1. Scroll to **Workbench 02 · Bulk CIN + LLPIN Checker**.
2. Click **Example mixed batch** (contains CINs, LLPINs `AAB-1234` and `aas-2513`, lowercase/whitespace, and `INVALID_ID`).
3. Highlight:
   - **5 Summary Cards** (`Total Processed`, `CIN Count`, `LLPIN Count`, `Valid Format`, `Invalid Format`).
   - **Automatic Type Detection**: CIN vs. LLPIN (`Entity: LLP`) vs. Unknown.
   - **Honest LLPIN Handling**: `Listing: Not applicable`, `State: Not encoded`, `Year: Not encoded`, `Classification: Not applicable`.
   - **Duplicate & Blank-Line Handling**: Blank lines ignored; duplicates flagged without discarding lines.

## 4. Architecture, Trust & QA (60 seconds)
- Show **Capabilities** (6 cards) and **How It Works** (4 steps).
- Walk through **Trust & Transparency**: no live MCA API, no fabricated NIC descriptions, pure TypeScript engine (`src/engine/`) decoupled from React (`src/components/`), and Vitest test coverage.
