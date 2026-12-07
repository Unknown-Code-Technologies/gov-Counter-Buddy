import { maskSensitiveText } from "./privacy";
import type {
  ScanIssue,
  ScanOverallStatus,
  ScanResponse,
  ServicePack,
} from "./types";

const PACK_CACHE_PREFIX = "counter_buddy_pack_v1_";
const PACK_SYNC_PREFIX = "counter_buddy_pack_synced_v1_";
const CHECKLIST_PREFIX = "counter_buddy_checklist_v1_";
const SCAN_REMINDER_PREFIX = "counter_buddy_scan_reminder_v1_";

export interface OfflineChecklistState {
  checkedDocs: Record<string, boolean>;
  checkedSteps: Record<number, boolean>;
  updatedAt: string | null;
}

export interface SavedScanReminder {
  packId: string;
  overallStatus: ScanOverallStatus;
  spokenSummary: string;
  issues: ScanIssue[];
  savedAt: string;
}

export function saveCachedPack(pack: ServicePack): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      `${PACK_CACHE_PREFIX}${pack.id}`,
      JSON.stringify(pack),
    );
    window.localStorage.setItem(
      `${PACK_SYNC_PREFIX}${pack.id}`,
      new Date().toISOString(),
    );
  } catch {
    // Ignore storage quota errors
  }
}

export function loadCachedPack(packId: string): {
  pack: ServicePack | null;
  syncedAt: string | null;
} {
  if (typeof window === "undefined") {
    return { pack: null, syncedAt: null };
  }
  try {
    const raw = window.localStorage.getItem(`${PACK_CACHE_PREFIX}${packId}`);
    const syncedAt = window.localStorage.getItem(
      `${PACK_SYNC_PREFIX}${packId}`,
    );
    if (!raw) return { pack: null, syncedAt };
    return { pack: JSON.parse(raw) as ServicePack, syncedAt };
  } catch {
    return { pack: null, syncedAt: null };
  }
}

export function loadChecklistState(packId: string): OfflineChecklistState {
  if (typeof window === "undefined") {
    return { checkedDocs: {}, checkedSteps: {}, updatedAt: null };
  }
  try {
    const raw = window.localStorage.getItem(`${CHECKLIST_PREFIX}${packId}`);
    if (!raw) {
      return { checkedDocs: {}, checkedSteps: {}, updatedAt: null };
    }
    const parsed = JSON.parse(raw) as Partial<OfflineChecklistState>;
    return {
      checkedDocs: parsed.checkedDocs ?? {},
      checkedSteps: parsed.checkedSteps ?? {},
      updatedAt: parsed.updatedAt ?? null,
    };
  } catch {
    return { checkedDocs: {}, checkedSteps: {}, updatedAt: null };
  }
}

export function saveChecklistState(
  packId: string,
  state: OfflineChecklistState,
): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      `${CHECKLIST_PREFIX}${packId}`,
      JSON.stringify(state),
    );
  } catch {
    // Ignore storage quota errors
  }
}

export function saveLastScanReminder(
  packId: string,
  scan: ScanResponse,
): void {
  if (typeof window === "undefined") return;
  try {
    // Privacy rule: store only masked text summaries, never raw photos or unmasked PII
    const safeReminder: SavedScanReminder = {
      packId,
      overallStatus: scan.overall_status,
      spokenSummary: maskSensitiveText(scan.spoken_summary),
      issues: scan.issues.map((issue) => ({
        ...issue,
        document: maskSensitiveText(issue.document),
        message: maskSensitiveText(issue.message),
      })),
      savedAt: new Date().toISOString(),
    };
    window.localStorage.setItem(
      `${SCAN_REMINDER_PREFIX}${packId}`,
      JSON.stringify(safeReminder),
    );
  } catch {
    // Ignore storage quota errors
  }
}

export function loadLastScanReminder(
  packId: string,
): SavedScanReminder | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(`${SCAN_REMINDER_PREFIX}${packId}`);
    if (!raw) return null;
    return JSON.parse(raw) as SavedScanReminder;
  } catch {
    return null;
  }
}

export function clearLastScanReminder(packId: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(`${SCAN_REMINDER_PREFIX}${packId}`);
  } catch {
    // Ignore errors
  }
}
