"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  fetchHealth,
  fetchServicePack,
  fetchServicePacks,
} from "@/lib/api";
import {
  getMockPackById,
  MOCK_DMT_PACK,
  MOCK_PACK_SUMMARIES,
} from "@/lib/mocks";
import { loadCachedPack, saveCachedPack } from "@/lib/offlineStorage";
import type {
  HealthResponse,
  Language,
  ServicePack,
  ServicePackSummary,
} from "@/lib/types";

const LANG_STORAGE_KEY = "counter_buddy_language";
const PACK_ID_STORAGE_KEY = "counter_buddy_selected_pack";

export type SwCacheState = "pending" | "ready" | "insecure_origin" | "unsupported";

interface AppContextValue {
  language: Language;
  setLanguage: (lang: Language) => void;
  isHydrated: boolean;
  hasChosenLanguage: boolean;
  selectedPackId: string;
  setSelectedPackId: (id: string) => void;
  packs: ServicePackSummary[];
  activePack: ServicePack;
  packSyncedAt: string | null;
  isBrowserOnline: boolean;
  swCacheState: SwCacheState;
  setSwCacheState: (state: SwCacheState) => void;
  backendStatus: "checking" | "live" | "offline";
  health: HealthResponse | null;
  forceMockMode: boolean;
  setForceMockMode: (value: boolean) => void;
  isUsingMock: boolean;
  refreshBackend: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>("en");
  const [isHydrated, setIsHydrated] = useState<boolean>(false);
  const [hasChosenLanguage, setHasChosenLanguage] = useState<boolean>(true);
  const [selectedPackId, setSelectedPackIdState] = useState<string>(
    "dmt-vehicle-transfer",
  );
  const [packs, setPacks] = useState<ServicePackSummary[]>(MOCK_PACK_SUMMARIES);
  const [activePack, setActivePack] = useState<ServicePack>(MOCK_DMT_PACK);
  const [packSyncedAt, setPackSyncedAt] = useState<string | null>(null);
  const [isBrowserOnline, setIsBrowserOnline] = useState<boolean>(true);
  const [swCacheState, setSwCacheState] = useState<SwCacheState>("pending");
  const [backendStatus, setBackendStatus] = useState<
    "checking" | "live" | "offline"
  >("checking");
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [forceMockMode, setForceMockMode] = useState<boolean>(false);

  // Prevent delayed storage hydration from overwriting an explicit user tap
  const userToggledLangRef = useRef(false);
  const userToggledPackRef = useRef(false);

  const setLanguage = useCallback((lang: Language) => {
    userToggledLangRef.current = true;
    setLanguageState(lang);
    setHasChosenLanguage(true);
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // Ignore storage failures in private browsing
    }
    if (typeof document !== "undefined") {
      document.documentElement.lang = lang;
    }
  }, []);

  const setSelectedPackId = useCallback((id: string) => {
    userToggledPackRef.current = true;
    setSelectedPackIdState(id);
    // Optimistically switch active pack from cache/mock immediately so offline UI updates instantaneously
    const cached = loadCachedPack(id);
    setActivePack(cached.pack ?? getMockPackById(id));
    setPackSyncedAt(cached.syncedAt);
    try {
      window.localStorage.setItem(PACK_ID_STORAGE_KEY, id);
    } catch {
      // Ignore storage failures
    }
  }, []);

  // Restore saved language, pack id, and track online/airplane mode events
  useEffect(() => {
    let savedLang: string | null = null;
    let savedPack: string | null = null;
    try {
      savedLang = window.localStorage.getItem(LANG_STORAGE_KEY);
      savedPack = window.localStorage.getItem(PACK_ID_STORAGE_KEY);
    } catch {
      savedLang = null;
      savedPack = null;
    }

    // Seed offline pack cache only if not already cached, so reloads in Airplane Mode
    // never overwrite a freshly synced backend Service Pack.
    if (!loadCachedPack(MOCK_DMT_PACK.id).pack) {
      saveCachedPack(MOCK_DMT_PACK);
    }
    if (!loadCachedPack("gazette-job-application").pack) {
      saveCachedPack(getMockPackById("gazette-job-application"));
    }
    if (!loadCachedPack("ds-business-registration").pack) {
      saveCachedPack(getMockPackById("ds-business-registration"));
    }

    const initialOnline =
      typeof navigator !== "undefined" ? navigator.onLine : true;

    queueMicrotask(() => {
      setIsBrowserOnline(initialOnline);
      const hasValidSavedLang =
        savedLang === "en" || savedLang === "si" || savedLang === "ta";
      if (!userToggledLangRef.current && hasValidSavedLang) {
        setLanguageState(savedLang as Language);
        document.documentElement.lang = savedLang as Language;
        setHasChosenLanguage(true);
      } else if (!userToggledLangRef.current) {
        setHasChosenLanguage(false);
      }
      if (!userToggledPackRef.current && savedPack) {
        setSelectedPackIdState(savedPack);
        const cached = loadCachedPack(savedPack);
        setActivePack(cached.pack ?? getMockPackById(savedPack));
        setPackSyncedAt(cached.syncedAt);
      }
      setIsHydrated(true);
    });

    const handleOnline = () => setIsBrowserOnline(true);
    const handleOffline = () => {
      setIsBrowserOnline(false);
      setBackendStatus("offline");
    };
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  const loadBackend = useCallback(async (packId: string) => {
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      const cached = loadCachedPack(packId);
      return {
        ok: false as const,
        fallbackPack: cached.pack ?? getMockPackById(packId),
        syncedAt: cached.syncedAt,
      };
    }

    try {
      const [healthData, packList, packDetail] = await Promise.all([
        fetchHealth(),
        fetchServicePacks(),
        fetchServicePack(packId),
      ]);
      saveCachedPack(packDetail);
      const { syncedAt } = loadCachedPack(packId);
      return {
        ok: true as const,
        healthData,
        packList,
        packDetail,
        syncedAt,
      };
    } catch {
      const cached = loadCachedPack(packId);
      return {
        ok: false as const,
        fallbackPack: cached.pack ?? getMockPackById(packId),
        syncedAt: cached.syncedAt,
      };
    }
  }, []);

  const refreshBackend = useCallback(async () => {
    setBackendStatus("checking");
    const result = await loadBackend(selectedPackId);
    if (result.ok) {
      setHealth(result.healthData);
      if (result.packList.length > 0) {
        setPacks(result.packList);
      }
      setActivePack(result.packDetail);
      setPackSyncedAt(result.syncedAt);
      setBackendStatus("live");
    } else {
      setHealth(null);
      setPacks(MOCK_PACK_SUMMARIES);
      setActivePack(result.fallbackPack);
      setPackSyncedAt(result.syncedAt);
      setBackendStatus("offline");
    }
  }, [loadBackend, selectedPackId]);

  useEffect(() => {
    let active = true;
    void loadBackend(selectedPackId).then((result) => {
      if (!active) return;
      if (result.ok) {
        setHealth(result.healthData);
        if (result.packList.length > 0) {
          setPacks(result.packList);
        }
        setActivePack(result.packDetail);
        setPackSyncedAt(result.syncedAt);
        setBackendStatus("live");
      } else {
        setHealth(null);
        setPacks(MOCK_PACK_SUMMARIES);
        setActivePack(result.fallbackPack);
        setPackSyncedAt(result.syncedAt);
        setBackendStatus("offline");
      }
    });
    return () => {
      active = false;
    };
  }, [loadBackend, selectedPackId, isBrowserOnline]);

  const isUsingMock =
    forceMockMode || !isBrowserOnline || backendStatus === "offline";

  return (
    <AppContext.Provider
      value={{
        language,
        setLanguage,
        isHydrated,
        hasChosenLanguage,
        selectedPackId,
        setSelectedPackId,
        packs,
        activePack,
        packSyncedAt,
        isBrowserOnline,
        swCacheState,
        setSwCacheState,
        backendStatus,
        health,
        forceMockMode,
        setForceMockMode,
        isUsingMock,
        refreshBackend,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error("useApp must be used inside AppProvider");
  }
  return ctx;
}
