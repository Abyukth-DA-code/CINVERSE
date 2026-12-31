export type ValidationStatus =
  | 'INVALID_STRUCTURE'
  | 'UNSUPPORTED_MAPPING'
  | 'PARTIALLY_DECODABLE'
  | 'FORMAT_VALID';

export type CinSegmentKey =
  | 'listingStatus'
  | 'industryCode'
  | 'stateCode'
  | 'incorporationYear'
  | 'companyClassification'
  | 'rocNumber';

export type MappingConfidence =
  | 'verified'
  | 'current'
  | 'structurally_valid'
  | 'historical'
  | 'uncertain'
  | 'unrecognized_in_dataset'
  | 'unsupported'
  | 'invalid';

export interface SourceReference {
  id: string;
  name: string;
  url: string;
  authorityLevel: string;
  verificationNote: string;
}

export interface EngineIssue {
  code: string;
  severity: 'error' | 'warning';
  segment?: CinSegmentKey;
  message: string;
  actualValue?: string;
  expected?: string;
}

export interface NormalizedCinResult {
  rawInput: string;
  normalizedCin: string;
  wasTrimmed: boolean;
  wasUppercased: boolean;
  isEmpty: boolean;
}

export interface ParsedCinSegments {
  listingStatus: string;
  industryCode: string;
  stateCode: string;
  incorporationYear: string;
  companyClassification: string;
  rocNumber: string;
}

export interface CinParseResult {
  success: boolean;
  normalized: NormalizedCinResult;
  segments: ParsedCinSegments | null;
  errors: EngineIssue[];
}

export interface DecodedSegment<T = string> {
  segment: CinSegmentKey;
  code: string;
  value?: T;
  label: string | null;
  description?: string;
  confidence: MappingConfidence;
  isStructurallyValid: boolean;
  isSupported: boolean;
  note?: string;
  sources: SourceReference[];
}

export interface UnsupportedMapping {
  segment: CinSegmentKey;
  code: string;
  reason: string;
}

export interface IndustryCodeEntry {
  code: string;
  description: string;
  nicVersion: string;
  sourceIds?: string[];
}

export interface CinDecodeOptions {
  currentYear?: number;
  minYear?: number;
  industryCodes?: Record<string, IndustryCodeEntry>;
}

export interface CinDecodeResult {
  originalInput: string;
  normalizedCin: string;
  isStructurallyValid: boolean;
  validationStatus: ValidationStatus;
  mcaRegistryVerified: false;
  segments: {
    listingStatus: DecodedSegment;
    industryCode: DecodedSegment;
    stateCode: DecodedSegment;
    incorporationYear: DecodedSegment<number>;
    companyClassification: DecodedSegment;
    rocNumber: DecodedSegment;
  } | null;
  errors: EngineIssue[];
  warnings: EngineIssue[];
  unsupportedMappings: UnsupportedMapping[];
  sources: SourceReference[];
}
