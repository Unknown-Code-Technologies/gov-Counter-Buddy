"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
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

interface AppContextValue {
  language: Language;
  setLanguage: (lang: Language) => void;
  selectedPackId: string;
  setSelectedPackId: (id: string) => void;
  packs: ServicePackSummary[];
  activePack: ServicePack;
  packSyncedAt: string | null;
  isBrowserOnline: boolean;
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
  const [selectedPackId, setSelectedPackIdState] = useState<string>(
    "dmt-vehicle-transfer",
  );
  const [packs, setPacks] = useState<ServicePackSummary[]>(MOCK_PACK_SUMMARIES);
  const [activePack, setActivePack] = useState<ServicePack>(MOCK_DMT_PACK);
  const [packSyncedAt, setPackSyncedAt] = useState<string | null>(null);
  const [isBrowserOnline, setIsBrowserOnline] = useState<boolean>(true);
  const [backendStatus, setBackendStatus] = useState<
    "checking" | "live" | "offline"
  >("checking");
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [forceMockMode, setForceMockMode] = useState<boolean>(false);

  const setLanguage = useCallback((lang: Language) => {
    setLanguageState(lang);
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
    setSelectedPackIdState(id);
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

    const initialOnline =
      typeof navigator !== "undefined" ? navigator.onLine : true;

    queueMicrotask(() => {
      setIsBrowserOnline(initialOnline);
      if (savedLang === "en" || savedLang === "si" || savedLang === "ta") {
        setLanguageState(savedLang);
        document.documentElement.lang = savedLang;
      }
      if (savedPack) {
        setSelectedPackIdState(savedPack);
      }
    });

    const handleOnline = () => setIsBrowserOnline(true);
    const handleOffline = () => setIsBrowserOnline(false);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  const loadBackend = useCallback(async (packId: string) => {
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
        selectedPackId,
        setSelectedPackId,
        packs,
        activePack,
        packSyncedAt,
        isBrowserOnline,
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
