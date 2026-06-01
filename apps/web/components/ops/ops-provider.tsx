"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type PropsWithChildren,
} from "react";
import { useRouter } from "next/navigation";
import {
  clearActiveOpsClub,
  clearOpsSession,
  getActiveOpsClub,
  getOpsAccessToken,
  setActiveOpsClub,
  setOpsAccessToken,
  type OpsClubSnapshot,
} from "@/lib/ops-token-storage";
import { fetchMe } from "@/lib/api-client";
import { isOpsSessionInvalid } from "@/lib/ops-session";

type OpsContextValue = {
  status: "loading" | "unauthenticated" | "authenticated";
  accessToken: string | null;
  activeClub: OpsClubSnapshot | null;
  signIn: (token: string) => Promise<void>;
  selectClub: (club: OpsClubSnapshot) => Promise<void>;
  clearClubContext: () => Promise<void>;
  signOut: () => Promise<void>;
};

const OpsContext = createContext<OpsContextValue | null>(null);

export function OpsProvider({ children }: PropsWithChildren) {
  const [status, setStatus] = useState<OpsContextValue["status"]>("loading");
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [activeClub, setActiveClubState] = useState<OpsClubSnapshot | null>(
    null,
  );

  const hydrate = useCallback(async () => {
    const [token, club] = await Promise.all([
      getOpsAccessToken(),
      getActiveOpsClub(),
    ]);

    if (!token) {
      setAccessToken(null);
      setActiveClubState(club);
      setStatus("unauthenticated");
      return;
    }

    try {
      const profile = await fetchMe(token);
      if (profile.role !== "nasaq_admin") {
        await clearOpsSession();
        setAccessToken(null);
        setActiveClubState(null);
        setStatus("unauthenticated");
        return;
      }

      setAccessToken(token);
      setActiveClubState(club);
      setStatus("authenticated");
    } catch (error) {
      if (isOpsSessionInvalid(error)) {
        await clearOpsSession();
        setAccessToken(null);
        setActiveClubState(null);
        setStatus("unauthenticated");
        return;
      }

      setAccessToken(token);
      setActiveClubState(club);
      setStatus("authenticated");
    }
  }, []);

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  const signIn = useCallback(async (token: string) => {
    await setOpsAccessToken(token);
    setAccessToken(token);
    setStatus("authenticated");
  }, []);

  const selectClub = useCallback(async (club: OpsClubSnapshot) => {
    await setActiveOpsClub(club);
    setActiveClubState(club);
  }, []);

  const clearClubContext = useCallback(async () => {
    await clearActiveOpsClub();
    setActiveClubState(null);
  }, []);

  const signOut = useCallback(async () => {
    await clearOpsSession();
    setAccessToken(null);
    setActiveClubState(null);
    setStatus("unauthenticated");
  }, []);

  const value = useMemo<OpsContextValue>(
    () => ({
      status,
      accessToken,
      activeClub,
      signIn,
      selectClub,
      clearClubContext,
      signOut,
    }),
    [status, accessToken, activeClub, signIn, selectClub, clearClubContext, signOut],
  );

  return <OpsContext.Provider value={value}>{children}</OpsContext.Provider>;
}

export function useOps(): OpsContextValue {
  const context = useContext(OpsContext);
  if (!context) {
    throw new Error("useOps must be used within OpsProvider");
  }

  return context;
}

export function useRequireOpsClub(redirectTo = "/1878/clubs") {
  const router = useRouter();
  const ops = useOps();

  useEffect(() => {
    if (ops.status === "loading") {
      return;
    }

    if (ops.status === "unauthenticated") {
      router.replace("/1878");
      return;
    }

    if (!ops.activeClub) {
      router.replace(redirectTo);
    }
  }, [ops.status, ops.activeClub, redirectTo, router]);

  return ops;
}

export function useRequireOpsAuth() {
  const router = useRouter();
  const ops = useOps();

  useEffect(() => {
    if (ops.status === "loading") {
      return;
    }

    if (ops.status === "unauthenticated") {
      router.replace("/1878");
    }
  }, [ops.status, router]);

  return ops;
}
