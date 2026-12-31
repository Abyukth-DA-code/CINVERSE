import companyTypesJson from '../data/companyTypes.json';
import industryCodesJson from '../data/industryCodes.json';
import listingStatusJson from '../data/listingStatus.json';
import stateCodesJson from '../data/stateCodes.json';
import { parseCin } from './cinParser';
import {
  createError,
  createUnsupportedMapping,
  createWarning,
  deduplicateSources,
  resolveSources,
} from './errorHandler';
import type {
  CinDecodeOptions,
  CinDecodeResult,
  DecodedSegment,
  EngineIssue,
  IndustryCodeEntry,
  SourceReference,
  UnsupportedMapping,
  ValidationStatus,
} from './types';

interface ListingRecord {
  code: string;
  label: string;
  description: string;
  status: string;
  sourceIds: string[];
}

interface StateRecord {
  code: string;
  name: string;
  roc?: string;
  status: 'current' | 'historical';
  historicalNote?: string;
  sourceIds: string[];
}

interface CompanyTypeRecord {
  code: string;
  label: string;
  description: string;
  status: string;
  sourceIds: string[];
}

const DEFAULT_MIN_YEAR = 1850;
const FIVE_DIGITS = /^[0-9]{5}$/;
const TWO_LETTERS = /^[A-Z]{2}$/;
const FOUR_DIGITS = /^[0-9]{4}$/;
const THREE_LETTERS = /^[A-Z]{3}$/;
const SIX_DIGITS = /^[0-9]{6}$/;

const listingMap: Record<string, ListingRecord> = listingStatusJson.codes;
const stateMap: Record<string, StateRecord> = stateCodesJson.codes as Record<
  string,
  StateRecord
>;
const uncertainStateNotes: Record<string, string> = stateCodesJson.uncertainCodes;
const companyTypeMap: Record<string, CompanyTypeRecord> = companyTypesJson.codes;
const uncertainCompanyTypeNotes: Record<string, string> =
  companyTypesJson.uncertainCodes;
const defaultIndustryMap: Record<string, IndustryCodeEntry> =
  industryCodesJson.codes;

/**
 * Validates and evaluates all 6 CIN segments, separating structural syntax checks
 * from dictionary lookup and historical/uncertain classification checks.
 */
export function validateCin(
  rawInput: string,
  options?: CinDecodeOptions,
): CinDecodeResult {
  const parsed = parseCin(rawInput);
  const errors: EngineIssue[] = [...parsed.errors];
  const warnings: EngineIssue[] = [];
  const unsupportedMappings: UnsupportedMapping[] = [];
  const collectedSources: SourceReference[] = [];

  if (!parsed.segments) {
    return {
      originalInput: parsed.normalized.rawInput,
      normalizedCin: parsed.normalized.normalizedCin,
      isStructurallyValid: false,
      validationStatus: 'INVALID_STRUCTURE',
      mcaRegistryVerified: false,
      segments: null,
      errors,
      warnings,
      unsupportedMappings,
      sources: [],
    };
  }

  const {
    listingStatus: rawListing,
    industryCode: rawIndustry,
    stateCode: rawState,
    incorporationYear: rawYear,
    companyClassification: rawCompanyType,
    rocNumber: rawRoc,
  } = parsed.segments;

  // 1. Listing Status (Position 1)
  const listingEntry = listingMap[rawListing];
  const isListingStructValid = rawListing === 'L' || rawListing === 'U';
  if (!isListingStructValid) {
    errors.push(
      createError(
        'INVALID_LISTING_STATUS',
        `Listing status "${rawListing}" at position 1 is invalid; expected "L" (Listed) or "U" (Unlisted).`,
        {
          segment: 'listingStatus',
          actualValue: rawListing,
          expected: 'L or U',
        },
      ),
    );
  }
  const listingSources = listingEntry ? resolveSources(listingEntry.sourceIds) : [];
  collectedSources.push(...listingSources);
  const listingSegment: DecodedSegment = {
    segment: 'listingStatus',
    code: rawListing,
    label: listingEntry ? listingEntry.label : null,
    description: listingEntry?.description,
    confidence: listingEntry ? 'verified' : 'invalid',
    isStructurallyValid: isListingStructValid,
    isSupported: Boolean(listingEntry),
    sources: listingSources,
  };

  // 2. Industry / Activity Code (Positions 2–6)
  const isIndustryStructValid = FIVE_DIGITS.test(rawIndustry);
  const industryDict = options?.industryCodes ?? defaultIndustryMap;
  const industryEntry = isIndustryStructValid ? industryDict[rawIndustry] : undefined;

  if (!isIndustryStructValid) {
    errors.push(
      createError(
        'INVALID_INDUSTRY_STRUCTURE',
        `Industry code "${rawIndustry}" at positions 2-6 must be exactly 5 numeric digits.`,
        {
          segment: 'industryCode',
          actualValue: rawIndustry,
          expected: '5 digits (00000-99999)',
        },
      ),
    );
  } else if (!industryEntry) {
    warnings.push(
      createWarning(
        'UNRECOGNIZED_INDUSTRY_CODE',
        `Industry code "${rawIndustry}" is structurally valid, but no verified NIC activity description is available in the loaded dataset.`,
        {
          segment: 'industryCode',
          actualValue: rawIndustry,
        },
      ),
    );
  }

  const industrySources = industryEntry?.sourceIds
    ? resolveSources(industryEntry.sourceIds)
    : resolveSources(industryCodesJson.sourceIds);
  collectedSources.push(...industrySources);

  const industrySegment: DecodedSegment = {
    segment: 'industryCode',
    code: rawIndustry,
    label: industryEntry ? industryEntry.description : null,
    description: industryEntry
      ? `${industryEntry.description} (${industryEntry.nicVersion})`
      : undefined,
    confidence: !isIndustryStructValid
      ? 'invalid'
      : industryEntry
        ? 'verified'
        : 'unrecognized_in_dataset',
    isStructurallyValid: isIndustryStructValid,
    isSupported: Boolean(industryEntry),
    note: !isIndustryStructValid
      ? undefined
      : industryEntry
        ? undefined
        : industryCodesJson.note,
    sources: industrySources,
  };

  // 3. State / Jurisdiction Code (Positions 7–8)
  const isStateStructValid = TWO_LETTERS.test(rawState);
  const stateEntry = isStateStructValid ? stateMap[rawState] : undefined;
  const uncertainStateNote = isStateStructValid
    ? uncertainStateNotes[rawState]
    : undefined;

  if (!isStateStructValid) {
    errors.push(
      createError(
        'INVALID_STATE_STRUCTURE',
        `State code "${rawState}" at positions 7-8 must be exactly 2 uppercase letters (A-Z).`,
        {
          segment: 'stateCode',
          actualValue: rawState,
          expected: '2 uppercase letters (A-Z)',
        },
      ),
    );
  } else if (stateEntry?.status === 'historical') {
    warnings.push(
      createWarning(
        'HISTORICAL_STATE_CODE',
        `State code "${rawState}" is a historical jurisdiction code (${stateEntry.name}). ${stateEntry.historicalNote ?? ''}`.trim(),
        {
          segment: 'stateCode',
          actualValue: rawState,
        },
      ),
    );
  } else if (!stateEntry) {
    const reason =
      uncertainStateNote ??
      `State code "${rawState}" is not recognized in the verified MCA state/jurisdiction dictionary.`;
    if (uncertainStateNote) {
      warnings.push(
        createWarning('UNCERTAIN_STATE_CODE', reason, {
          segment: 'stateCode',
          actualValue: rawState,
        }),
      );
    } else {
      errors.push(
        createError('UNRECOGNIZED_STATE_CODE', reason, {
          segment: 'stateCode',
          actualValue: rawState,
        }),
      );
    }
    unsupportedMappings.push(createUnsupportedMapping('stateCode', rawState, reason));
  }

  const stateSources = stateEntry ? resolveSources(stateEntry.sourceIds) : [];
  collectedSources.push(...stateSources);
  const stateSegment: DecodedSegment = {
    segment: 'stateCode',
    code: rawState,
    label: stateEntry ? stateEntry.name : null,
    description: stateEntry ? stateEntry.roc : undefined,
    confidence: !isStateStructValid
      ? 'invalid'
      : stateEntry
        ? stateEntry.status
        : uncertainStateNote
          ? 'uncertain'
          : 'unsupported',
    isStructurallyValid: isStateStructValid,
    isSupported: Boolean(stateEntry),
    note: stateEntry?.historicalNote ?? uncertainStateNote,
    sources: stateSources,
  };

  // 4. Incorporation Year (Positions 9–12)
  const currentYear = options?.currentYear ?? new Date().getFullYear();
  const minYear = options?.minYear ?? DEFAULT_MIN_YEAR;
  const isYearDigitsValid = FOUR_DIGITS.test(rawYear);
  const parsedYear = isYearDigitsValid ? Number.parseInt(rawYear, 10) : undefined;
  let isYearValid = isYearDigitsValid;

  if (!isYearDigitsValid) {
    errors.push(
      createError(
        'INVALID_YEAR_STRUCTURE',
        `Incorporation year "${rawYear}" at positions 9-12 must be a 4-digit number.`,
        {
          segment: 'incorporationYear',
          actualValue: rawYear,
          expected: `4 digits (${minYear}-${currentYear})`,
        },
      ),
    );
  } else if (parsedYear !== undefined && parsedYear > currentYear) {
    isYearValid = false;
    errors.push(
      createError(
        'FUTURE_INCORPORATION_YEAR',
        `Incorporation year "${rawYear}" cannot be in the future (current year: ${currentYear}).`,
        {
          segment: 'incorporationYear',
          actualValue: rawYear,
          expected: `<= ${currentYear}`,
        },
      ),
    );
  } else if (parsedYear !== undefined && parsedYear < minYear) {
    isYearValid = false;
    errors.push(
      createError(
        'INVALID_INCORPORATION_YEAR',
        `Incorporation year "${rawYear}" is earlier than the minimum supported corporate year (${minYear}).`,
        {
          segment: 'incorporationYear',
          actualValue: rawYear,
          expected: `>= ${minYear}`,
        },
      ),
    );
  }

  const yearSegment: DecodedSegment<number> = {
    segment: 'incorporationYear',
    code: rawYear,
    value: parsedYear,
    label: isYearValid ? rawYear : null,
    confidence: isYearValid ? 'structurally_valid' : 'invalid',
    isStructurallyValid: isYearValid,
    isSupported: isYearValid,
    sources: [],
  };

  // 5. Company Classification (Positions 13–15)
  const isCompanyTypeStructValid = THREE_LETTERS.test(rawCompanyType);
  const companyTypeEntry = isCompanyTypeStructValid
    ? companyTypeMap[rawCompanyType]
    : undefined;
  const uncertainCompanyNote = isCompanyTypeStructValid
    ? uncertainCompanyTypeNotes[rawCompanyType]
    : undefined;

  if (!isCompanyTypeStructValid) {
    errors.push(
      createError(
        'INVALID_CLASSIFICATION_STRUCTURE',
        `Company classification "${rawCompanyType}" at positions 13-15 must be exactly 3 uppercase letters (A-Z).`,
        {
          segment: 'companyClassification',
          actualValue: rawCompanyType,
          expected: '3 uppercase letters (A-Z)',
        },
      ),
    );
  } else if (!companyTypeEntry) {
    const reason =
      uncertainCompanyNote ??
      `Company classification "${rawCompanyType}" is not in the verified MCA classification dictionary.`;
    if (uncertainCompanyNote) {
      warnings.push(
        createWarning('UNCERTAIN_CLASSIFICATION_CODE', reason, {
          segment: 'companyClassification',
          actualValue: rawCompanyType,
        }),
      );
    } else {
      errors.push(
        createError('UNSUPPORTED_CLASSIFICATION_CODE', reason, {
          segment: 'companyClassification',
          actualValue: rawCompanyType,
        }),
      );
    }
    unsupportedMappings.push(
      createUnsupportedMapping('companyClassification', rawCompanyType, reason),
    );
  }

  const companyTypeSources = companyTypeEntry
    ? resolveSources(companyTypeEntry.sourceIds)
    : [];
  collectedSources.push(...companyTypeSources);

  const companyTypeSegment: DecodedSegment = {
    segment: 'companyClassification',
    code: rawCompanyType,
    label: companyTypeEntry ? companyTypeEntry.label : null,
    description: companyTypeEntry?.description,
    confidence: !isCompanyTypeStructValid
      ? 'invalid'
      : companyTypeEntry
        ? 'verified'
        : uncertainCompanyNote
          ? 'uncertain'
          : 'unsupported',
    isStructurallyValid: isCompanyTypeStructValid,
    isSupported: Boolean(companyTypeEntry),
    note: uncertainCompanyNote,
    sources: companyTypeSources,
  };

  // 6. ROC Registration Number (Positions 16–21)
  const isRocDigitsValid = SIX_DIGITS.test(rawRoc);
  const isRocNonZero = rawRoc !== '000000';
  const isRocValid = isRocDigitsValid && isRocNonZero;

  if (!isRocDigitsValid) {
    errors.push(
      createError(
        'INVALID_ROC_NUMBER',
        `ROC registration number "${rawRoc}" at positions 16-21 must be exactly 6 numeric digits.`,
        {
          segment: 'rocNumber',
          actualValue: rawRoc,
          expected: '6 digits (000001-999999)',
        },
      ),
    );
  } else if (!isRocNonZero) {
    errors.push(
      createError(
        'INVALID_ROC_NUMBER',
        'ROC registration number "000000" is invalid; registration serial numbers must be non-zero.',
        {
          segment: 'rocNumber',
          actualValue: rawRoc,
          expected: '000001-999999',
        },
      ),
    );
  }

  const rocSegment: DecodedSegment = {
    segment: 'rocNumber',
    code: rawRoc,
    label: isRocValid ? `ROC Serial ${rawRoc}` : null,
    confidence: isRocValid ? 'structurally_valid' : 'invalid',
    isStructurallyValid: isRocValid,
    isSupported: isRocValid,
    sources: [],
  };

  const isStructurallyValid =
    parsed.success &&
    isListingStructValid &&
    isIndustryStructValid &&
    isStateStructValid &&
    isYearValid &&
    isCompanyTypeStructValid &&
    isRocValid;

  let validationStatus: ValidationStatus;
  if (!isStructurallyValid) {
    validationStatus = 'INVALID_STRUCTURE';
  } else if (unsupportedMappings.length > 0) {
    validationStatus = 'UNSUPPORTED_MAPPING';
  } else if (!industrySegment.isSupported) {
    validationStatus = 'PARTIALLY_DECODABLE';
  } else {
    validationStatus = 'FORMAT_VALID';
  }

  return {
    originalInput: parsed.normalized.rawInput,
    normalizedCin: parsed.normalized.normalizedCin,
    isStructurallyValid,
    validationStatus,
    mcaRegistryVerified: false,
    segments: {
      listingStatus: listingSegment,
      industryCode: industrySegment,
      stateCode: stateSegment,
      incorporationYear: yearSegment,
      companyClassification: companyTypeSegment,
      rocNumber: rocSegment,
    },
    errors,
    warnings,
    unsupportedMappings,
    sources: deduplicateSources(collectedSources),
  };
}
