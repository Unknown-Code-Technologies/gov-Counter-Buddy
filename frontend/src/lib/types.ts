export type Language = "en" | "si" | "ta";

export type ScanOverallStatus = "ready" | "fix_before_you_go";

export type ScanIssueType =
  | "name_match"
  | "nic_match"
  | "signature_present"
  | "image_clarity"
  | "expired_or_missing";

export type IssueSeverity = "blocking" | "warning";

export interface ErrorDetail {
  code: string;
  message: string;
}

export interface ErrorResponse {
  error: ErrorDetail;
}

export interface HealthResponse {
  status: string;
  auth_mode: string;
  model: string;
  live_model_configured: boolean;
}

export interface ServicePackSummary {
  id: string;
  titles: Record<Language, string>;
}

export interface ServicePackListResponse {
  packs: ServicePackSummary[];
}

export interface RequiredDocument {
  id: string;
  name: string;
  checks: string[];
  optional?: boolean;
  notes?: string | null;
}

export interface ServicePack {
  id: string;
  titles: Record<Language, string>;
  source_url: string | null;
  reference_urls?: string[];
  last_verified: string | null;
  required_documents: RequiredDocument[];
  counter_steps: string[];
  key_phrases: Record<string, string[]>;
  common_rejection_reasons: string[];
  clerk_questions: string[];
  coach_tips: string[];
  fee_note: string | null;
  counter_number?: string | null;
  fees?: string | null;
  processing_time?: string | null;
  office_location?: string | null;
}

export interface ScanIssue {
  type: ScanIssueType;
  severity: IssueSeverity;
  document: string;
  message: string;
}

export interface ScanResponse {
  pack_id: string;
  language: Language;
  overall_status: ScanOverallStatus;
  issues: ScanIssue[];
  spoken_summary: string;
  source_url: string | null;
  last_verified: string | null;
  disclaimer: string;
  masked_preview?: Record<string, string>;
}

export interface DecodeResponse {
  language: Language;
  what_it_is: string;
  what_to_do: string;
  deadline: string | null;
  reference_number: string | null;
  spoken_text: string;
  verification_note: string;
}

export interface GazetteMatchItem {
  notice_id: string;
  rank: number;
  title: string;
  department: string;
  district: string;
  closing_date: string;
  page_reference: string;
  reason: string;
  rehearse_pack_id: string;
}

export interface GazetteMatchResponse {
  language: Language;
  gazette_issue: string;
  matches: GazetteMatchItem[];
  spoken_summary: string;
  disclaimer: string;
}

export type RehearseMode = "clerk" | "coach";

export type SpeakerRole = "clerk" | "coach" | "user";

export type SuggestedAction =
  | "continue"
  | "switch_to_coach"
  | "finish_and_report";

export type ReadinessLevel = "ready" | "needs_fixes" | "not_ready";

export interface TranscriptTurn {
  speaker: SpeakerRole;
  text: string;
}

export interface RehearseTurnResponse {
  session_id: str_alias;
  mode: RehearseMode;
  language: Language;
  user_transcript: string | null;
  reply_text: string;
  audio_base64: string | null;
  audio_mime_type: string | null;
  suggested_action: SuggestedAction;
  turn_number: number;
}

type str_alias = string;

export interface RehearseReportResponse {
  pack_id: string;
  language: Language;
  readiness: ReadinessLevel;
  would_be_rejected: string[];
  what_to_bring: string[];
  what_to_say: string[];
  spoken_summary: string;
  source_url: string | null;
  last_verified: string | null;
}
