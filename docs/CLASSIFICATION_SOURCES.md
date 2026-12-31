# CINVERSE — Classification Sources & Verification Registry

**Project:** CINVERSE — Corporate Identity Intelligence Platform  
**Milestone:** 02 — CIN Format Research and Data Specification  

This document records every CIN segment classification mapping, its primary or secondary source URL, and its verification status (`VERIFIED`, `HISTORICAL`, or `UNCERTAIN`). **No unverified codes are invented or promoted as authoritative.**

---

## 1. Primary Authoritative Portals

| Authority | Role | URL |
| :--- | :--- | :--- |
| **Ministry of Corporate Affairs (MCA)** | Issuing authority for CIN, Master Data, and ROC jurisdictions | https://www.mca.gov.in |
| **Ministry of Statistics & Programme Implementation (MoSPI)** | Custodian of National Industrial Classification (NIC-2004, NIC-2008, NIC-2025) | https://www.mospi.gov.in |

---

## 2. Listing Status Codes (Position 1)

| Code | Meaning | Status | Source |
| :--- | :--- | :--- | :--- |
| `L` | Listed (company with securities listed on a recognized stock exchange) | `VERIFIED` | MCA CIN specification (`https://www.mca.gov.in`); corroborated by [Razorpay](https://razorpay.com/learn/corporate-identification-number-cin/), [Tally Solutions](https://tallysolutions.com/business-guides/cin-number/) |
| `U` | Unlisted (company not listed on a recognized stock exchange) | `VERIFIED` | MCA CIN specification (`https://www.mca.gov.in`); corroborated by [Razorpay](https://razorpay.com/learn/corporate-identification-number-cin/), [Tally Solutions](https://tallysolutions.com/business-guides/cin-number/) |

---

## 3. State & Jurisdiction Codes (Positions 7–8)

### 3.1 Standard Verified State & Union Territory Codes

| Code | State / Union Territory | Primary ROC Context | Status | Source |
| :--- | :--- | :--- | :--- | :--- |
| `AN` | Andaman and Nicobar Islands | ROC Andaman & Nicobar | `VERIFIED` | [CS Pratik](https://www.cspratik.com/cin-code-list/), MCA ROC directory (`https://www.mca.gov.in`) |
| `AP` | Andhra Pradesh | ROC Vijayawada (historically ROC Hyderabad prior to 2014 bifurcation) | `VERIFIED` | [CS Pratik](https://www.cspratik.com/cin-code-list/), MCA ROC directory (`https://www.mca.gov.in`) |
| `AR` | Arunachal Pradesh | ROC Shillong | `VERIFIED` | [CS Pratik](https://www.cspratik.com/cin-code-list/) |
| `AS` | Assam | ROC Guwahati | `VERIFIED` | [CS Pratik](https://www.cspratik.com/cin-code-list/) |
| `BR` | Bihar | ROC Patna | `VERIFIED` | [CS Pratik](https://www.cspratik.com/cin-code-list/) |
| `CH` | Chandigarh | ROC Chandigarh | `VERIFIED` | [CS Pratik](https://www.cspratik.com/cin-code-list/) |
| `DL` | Delhi (NCT) | ROC Delhi | `VERIFIED` | [CS Pratik](https://www.cspratik.com/cin-code-list/), [myHQ](https://myhq.in) |
| `GA` | Goa | ROC Goa | `VERIFIED` | [CS Pratik](https://www.cspratik.com/cin-code-list/) |
| `GJ` | Gujarat | ROC Ahmedabad | `VERIFIED` | [CS Pratik](https://www.cspratik.com/cin-code-list/) |
| `HP` | Himachal Pradesh | ROC Shimla | `VERIFIED` | [CS Pratik](https://www.cspratik.com/cin-code-list/) |
| `HR` | Haryana | ROC Delhi / Chandigarh | `VERIFIED` | [CS Pratik](https://www.cspratik.com/cin-code-list/) |
| `JH` | Jharkhand | ROC Ranchi | `VERIFIED` | [CS Pratik](https://www.cspratik.com/cin-code-list/) |
| `JK` | Jammu and Kashmir | ROC Jammu & Kashmir | `VERIFIED` | [CS Pratik](https://www.cspratik.com/cin-code-list/) |
| `KA` | Karnataka | ROC Bengaluru | `VERIFIED` | [CS Pratik](https://www.cspratik.com/cin-code-list/), [Tally Solutions](https://tallysolutions.com/business-guides/cin-number/) |
| `KL` | Kerala | ROC Ernakulam | `VERIFIED` | [CS Pratik](https://www.cspratik.com/cin-code-list/) |
| `LD` | Lakshadweep | ROC Ernakulam | `VERIFIED` | [CS Pratik](https://www.cspratik.com/cin-code-list/) |
| `MH` | Maharashtra | ROC Mumbai / Pune / Nagpur | `VERIFIED` | [CS Pratik](https://www.cspratik.com/cin-code-list/), [myHQ](https://myhq.in) |
| `ML` | Meghalaya | ROC Shillong | `VERIFIED` | [CS Pratik](https://www.cspratik.com/cin-code-list/) |
| `MN` | Manipur | ROC Shillong | `VERIFIED` | [CS Pratik](https://www.cspratik.com/cin-code-list/) |
| `MP` | Madhya Pradesh | ROC Gwalior | `VERIFIED` | [CS Pratik](https://www.cspratik.com/cin-code-list/) |
| `MZ` | Mizoram | ROC Shillong | `VERIFIED` | [CS Pratik](https://www.cspratik.com/cin-code-list/) |
| `NL` | Nagaland | ROC Shillong | `VERIFIED` | [CS Pratik](https://www.cspratik.com/cin-code-list/) |
| `PB` | Punjab | ROC Chandigarh | `VERIFIED` | [CS Pratik](https://www.cspratik.com/cin-code-list/) |
| `PY` | Puducherry | ROC Puducherry | `VERIFIED` | [CS Pratik](https://www.cspratik.com/cin-code-list/), [DDVAT](https://ddvat.gov.in) |
| `RJ` | Rajasthan | ROC Jaipur | `VERIFIED` | [CS Pratik](https://www.cspratik.com/cin-code-list/) |
| `SK` | Sikkim | ROC Gangtok | `VERIFIED` | [CS Pratik](https://www.cspratik.com/cin-code-list/) |
| `TN` | Tamil Nadu | ROC Chennai / Coimbatore | `VERIFIED` | [CS Pratik](https://www.cspratik.com/cin-code-list/) |
| `TR` | Tripura | ROC Shillong | `VERIFIED` | [CS Pratik](https://www.cspratik.com/cin-code-list/) |
| `UP` | Uttar Pradesh | ROC Kanpur | `VERIFIED` | [CS Pratik](https://www.cspratik.com/cin-code-list/) |
| `WB` | West Bengal | ROC Kolkata | `VERIFIED` | [CS Pratik](https://www.cspratik.com/cin-code-list/) |

### 3.2 Historical, Transitioned, and Variant State / UT Codes

> [!WARNING]
> **Do not treat historical aliases as interchangeable.** An entity incorporated before a state reorganization may retain its legacy code in MCA records, whereas newer incorporations use the updated code.

| Code | Jurisdiction | Notes | Status | Source |
| :--- | :--- | :--- | :--- | :--- |
| `TG` | Telangana | Primary MCA code adopted for Telangana post-2014 bifurcation from Andhra Pradesh (`AP`). | `VERIFIED` | [TaxGuru](https://taxguru.in), [CompanysRegistration](https://www.companysregistration.com) |
| `TS` | Telangana | Widely used in state/commercial databases; occasionally seen as an alias, though `TG` is primary in MCA. | `UNCERTAIN` | [CompanysRegistration](https://www.companysregistration.com), [DDVAT](https://ddvat.gov.in) |
| `OR` | Odisha | Legacy code (formerly Orissa) prevalent in older MCA master data. | `HISTORICAL` | [CompanysRegistration](https://www.companysregistration.com), [CS Pratik](https://www.cspratik.com/cin-code-list/) |
| `OD` | Odisha | Modern standard code for Odisha. | `VERIFIED` | [DDVAT](https://ddvat.gov.in), [CS Pratik](https://www.cspratik.com/cin-code-list/) |
| `CT` | Chhattisgarh | Code frequently used in MCA/TIN backend matrices. | `VERIFIED` | [DDVAT](https://ddvat.gov.in) |
| `CG` | Chhattisgarh | Common postal/state abbreviation; appears in secondary CIN tables. | `UNCERTAIN` | [CS Pratik](https://www.cspratik.com/cin-code-list/) |
| `UT` | Uttarakhand | Legacy MCA/ROC code for Uttarakhand (formerly Uttaranchal). | `HISTORICAL` | [CompanysRegistration](https://www.companysregistration.com) |
| `UA` | Uttarakhand | Historical code for Uttaranchal prior to 2007 renaming. | `HISTORICAL` | [BullseyeLocations](https://www.bullseyelocations.com) |
| `UK` | Uttarakhand | Modern alternative code for Uttarakhand. | `UNCERTAIN` | [BullseyeLocations](https://www.bullseyelocations.com) |
| `DD` | Daman and Diu | Pre-2020 Union Territory code (merged with Dadra and Nagar Haveli in Jan 2020). | `HISTORICAL` | [CS Pratik](https://www.cspratik.com/cin-code-list/) |
| `DN` | Dadra and Nagar Haveli | Pre-2020 Union Territory code (merged with Daman and Diu in Jan 2020). | `HISTORICAL` | [CS Pratik](https://www.cspratik.com/cin-code-list/) |
| `LA` | Ladakh | Union Territory formed in 2019; ROC usage in MCA Master Data requires direct verification. | `UNCERTAIN` | MCA ROC reference (`https://www.mca.gov.in`) |

---

## 4. Company Classification Codes (Positions 13–15)

| Code | Meaning | Status | Source |
| :--- | :--- | :--- | :--- |
| `PLC` | Public Limited Company | `VERIFIED` | [MCA](https://www.mca.gov.in), [LegalXIndia](https://legalxindia.com), [CS Pratik](https://www.cspratik.com/cin-code-list/) |
| `PTC` | Private Limited Company | `VERIFIED` | [MCA](https://www.mca.gov.in), [LegalXIndia](https://legalxindia.com), [CS Pratik](https://www.cspratik.com/cin-code-list/) |
| `OPC` | One Person Company | `VERIFIED` | [MCA](https://www.mca.gov.in), [IndiaFilings](https://www.indiafilings.com), [CS Pratik](https://www.cspratik.com/cin-code-list/) |
| `GOI` | Government of India Company (Central Government undertaking, ≥ 51% shareholding) | `VERIFIED` | [TaxGuru](https://taxguru.in), [CA Preeti Aggarwal](https://capreetiaggarwal.com) |
| `SGC` | State Government Company (State Government undertaking, ≥ 51% shareholding) | `VERIFIED` | [TaxGuru](https://taxguru.in), [CA Preeti Aggarwal](https://capreetiaggarwal.com) |
| `NPL` | Not-for-Profit License Company (Section 8 / Section 25 Company) | `VERIFIED` | [CA Preeti Aggarwal](https://capreetiaggarwal.com), [CS Pratik](https://www.cspratik.com/cin-code-list/) |
| `ULL` | Public Limited Company with Unlimited Liability | `VERIFIED` | [CA Preeti Aggarwal](https://capreetiaggarwal.com), [LegalXIndia](https://legalxindia.com) |
| `FTC` | Subsidiary of a Foreign Company | `VERIFIED` | [CS Pratik](https://www.cspratik.com/cin-code-list/) |
| `FLC` | Financial Leasing Company | `HISTORICAL` / `UNCERTAIN` | [CS Pratik](https://www.cspratik.com/cin-code-list/) (seen in older CINs; requires MCA Master Data confirmation) |
| `GAP` | General Association — Public | `UNCERTAIN` | [CS Pratik](https://www.cspratik.com/cin-code-list/) (rare/legacy; requires MCA Master Data confirmation) |
| `GAT` | General Association — Private | `UNCERTAIN` | [CS Pratik](https://www.cspratik.com/cin-code-list/) (rare/legacy; requires MCA Master Data confirmation) |
| `ULT` | Private Company with Unlimited Liability | `UNCERTAIN` | [CS Pratik](https://www.cspratik.com/cin-code-list/) (rare; requires MCA Master Data confirmation) |

---

## 5. Industry / Activity Codes (Positions 2–6)

- **Standard:** 5-digit **National Industrial Classification (NIC)** subclass codes maintained by **MoSPI** (`https://www.mospi.gov.in`).
- **Active Regimes in MCA Data:**
  - **NIC-2008** (aligned with ISIC Rev. 4; ~1,300+ 5-digit subclasses) — used for modern incorporations.
  - **NIC-2004** (aligned with ISIC Rev. 3.1) & **NIC-1998** — retained in legacy CINs incorporated prior to NIC-2008 adoption.
  - **NIC-2025** (6-digit structure aligned with ISIC Rev. 5, announced via PIB/MoSPI) — not yet reflected in the 5-digit CIN position 2–6 slot.
- **Verification Policy:** Do **not** assume any arbitrary 5-digit number (`00000`–`99999`) is a valid NIC code. Industry-code decoding requires importing an official MoSPI NIC dataset in a future milestone.
