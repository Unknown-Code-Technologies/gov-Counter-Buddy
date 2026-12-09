import type {
  DecodeResponse,
  ErrorResponse,
  GazetteMatchResponse,
  HealthResponse,
  Language,
  RehearseMode,
  RehearseReportResponse,
  RehearseTurnResponse,
  ScanResponse,
  ServicePack,
  ServicePackListResponse,
  ServicePackSummary,
  TranscriptTurn,
} from "./types";

/**
 * Default to same-origin relative `/api/...` paths so Next.js `rewrites()` proxies
 * requests seamlessly on localhost, real phones over LAN (`http://192.168.x.x:3000`),
 * and HTTPS tunnels without cross-origin / port-8000 issues.
 * Set `NEXT_PUBLIC_API_BASE_URL` only if overriding to an external backend host.
 */
export const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_BASE_URL || ""
).replace(/\/+$/, "");

const DISCOVERY_TIMEOUT_MS = 5_000;

export class ApiError extends Error {
  code: string;
  status: number;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

async function fetchWithTimeout(
  url: string,
  init: RequestInit,
  timeoutMs: number,
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      ...init,
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timer);
  }
}

async function parseErrorResponse(response: Response): Promise<ApiError> {
  try {
    const body = (await response.json()) as Partial<ErrorResponse>;
    if (body?.error?.message) {
      return new ApiError(
        response.status,
        body.error.code || `HTTP_${response.status}`,
        body.error.message,
      );
    }
  } catch {
    // Fall through to generic status error
  }
  return new ApiError(
    response.status,
    `HTTP_${response.status}`,
    `Request failed with HTTP ${response.status}.`,
  );
}

export async function fetchHealth(): Promise<HealthResponse> {
  const response = await fetchWithTimeout(
    `${API_BASE_URL}/api/health`,
    { cache: "no-store" },
    DISCOVERY_TIMEOUT_MS,
  );
  if (!response.ok) {
    throw await parseErrorResponse(response);
  }
  return response.json() as Promise<HealthResponse>;
}

export async function fetchServicePacks(): Promise<ServicePackSummary[]> {
  const response = await fetchWithTimeout(
    `${API_BASE_URL}/api/packs`,
    { cache: "no-store" },
    DISCOVERY_TIMEOUT_MS,
  );
  if (!response.ok) {
    throw await parseErrorResponse(response);
  }
  const data = (await response.json()) as ServicePackListResponse;
  return data.packs;
}

export async function fetchServicePack(packId: string): Promise<ServicePack> {
  const response = await fetchWithTimeout(
    `${API_BASE_URL}/api/packs/${encodeURIComponent(packId)}`,
    { cache: "no-store" },
    DISCOVERY_TIMEOUT_MS,
  );
  if (!response.ok) {
    throw await parseErrorResponse(response);
  }
  return response.json() as Promise<ServicePack>;
}

export async function scanDocuments(params: {
  packId: string;
  language: Language;
  files: File[];
}): Promise<ScanResponse> {
  const formData = new FormData();
  formData.append("pack_id", params.packId);
  formData.append("language", params.language);
  for (const file of params.files) {
    formData.append("files", file);
  }

  const response = await fetch(`${API_BASE_URL}/api/scan`, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    throw await parseErrorResponse(response);
  }
  return response.json() as Promise<ScanResponse>;
}

export async function decodeOfficialLetter(params: {
  file: File;
  language: Language;
}): Promise<DecodeResponse> {
  const formData = new FormData();
  formData.append("file", params.file);
  formData.append("language", params.language);

  const response = await fetch(`${API_BASE_URL}/api/decode`, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    throw await parseErrorResponse(response);
  }
  return response.json() as Promise<DecodeResponse>;
}

export async function matchGazetteProfile(params: {
  profileText: string;
  language: Language;
  maxResults?: number;
}): Promise<GazetteMatchResponse> {
  const response = await fetch(`${API_BASE_URL}/api/gazette/match`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      profile_text: params.profileText,
      language: params.language,
      max_results: params.maxResults ?? 5,
    }),
  });

  if (!response.ok) {
    throw await parseErrorResponse(response);
  }
  return response.json() as Promise<GazetteMatchResponse>;
}

export async function sendRehearseTurn(params: {
  packId: string;
  mode: RehearseMode;
  language: Language;
  sessionId?: string | null;
  userText?: string;
  audioFile?: File;
}): Promise<RehearseTurnResponse> {
  const formData = new FormData();
  formData.append("pack_id", params.packId);
  formData.append("mode", params.mode);
  formData.append("language", params.language);
  if (params.sessionId) {
    formData.append("session_id", params.sessionId);
  }
  if (params.userText && params.userText.trim()) {
    formData.append("user_text", params.userText.trim());
  }
  if (params.audioFile) {
    formData.append("audio", params.audioFile);
  }

  const response = await fetch(`${API_BASE_URL}/api/rehearse/turn`, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    throw await parseErrorResponse(response);
  }
  return response.json() as Promise<RehearseTurnResponse>;
}

export async function fetchRehearseReport(params: {
  packId: string;
  language: Language;
  sessionId?: string | null;
  transcript: TranscriptTurn[];
}): Promise<RehearseReportResponse> {
  const response = await fetch(`${API_BASE_URL}/api/rehearse/report`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      pack_id: params.packId,
      language: params.language,
      session_id: params.sessionId ?? null,
      transcript: params.transcript,
    }),
  });

  if (!response.ok) {
    throw await parseErrorResponse(response);
  }
  return response.json() as Promise<RehearseReportResponse>;
}

export async function fetchTtsAudio(params: {
  text: string;
  language: Language;
  mode?: RehearseMode;
}): Promise<{ audio_base64: string | null; audio_mime_type: string | null }> {
  const response = await fetch(`${API_BASE_URL}/api/tts`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      text: params.text,
      language: params.language,
      mode: params.mode ?? "coach",
    }),
  });
  if (!response.ok) {
    return { audio_base64: null, audio_mime_type: null };
  }
  return response.json() as Promise<{
    audio_base64: string | null;
    audio_mime_type: string | null;
  }>;
}
