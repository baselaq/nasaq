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
import { fetchMe, sendOtp, verifyOtp, type MeResponse } from "@/lib/api-client";
import { getClubSlugForApi } from "@/lib/club-host";
import {
  clearSessionStorage,
  getStoredAccessToken,
  getStoredClubSnapshot,
  setStoredAccessToken,
  setStoredClubSnapshot,
  type ClubSnapshot,
} from "@/lib/token-storage";

export type AuthStatus = "loading" | "unauthenticated" | "authenticated";

type AuthContextValue = {
  status: AuthStatus;
  accessToken: string | null;
  me: MeResponse | null;
  club: ClubSnapshot | null;
  clubSlug: string | null;
  pendingPhone: string | null;
  setPendingPhone: (phone: string | null) => void;
  requestOtp: (phone: string) => Promise<void>;
  confirmOtp: (phone: string, code: string) => Promise<void>;
  signOut: () => Promise<void>;
  refreshSession: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: PropsWithChildren) {
  const [status, setStatus] = useState<AuthStatus>("loading");
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [me, setMe] = useState<MeResponse | null>(null);
  const [club, setClub] = useState<ClubSnapshot | null>(null);
  const [pendingPhone, setPendingPhone] = useState<string | null>(null);
  const [clubSlug, setClubSlug] = useState<string | null>(null);

  useEffect(() => {
    setClubSlug(getClubSlugForApi());
  }, []);

  const refreshSession = useCallback(async () => {
    const token = await getStoredAccessToken();
    if (!token) {
      setAccessToken(null);
      setMe(null);
      setClub(null);
      setStatus("unauthenticated");
      return;
    }

    try {
      const [profile, storedClub] = await Promise.all([
        fetchMe(token),
        getStoredClubSnapshot(),
      ]);
      setAccessToken(token);
      setMe(profile);
      setClub(storedClub);
      setStatus("authenticated");
    } catch {
      await clearSessionStorage();
      setAccessToken(null);
      setMe(null);
      setClub(null);
      setStatus("unauthenticated");
    }
  }, []);

  useEffect(() => {
    void refreshSession();
  }, [refreshSession]);

  const requestOtp = useCallback(async (phone: string) => {
    const slug = getClubSlugForApi();
    await sendOtp(phone, slug);
    setPendingPhone(phone);
  }, []);

  const confirmOtp = useCallback(async (phone: string, code: string) => {
    const slug = getClubSlugForApi();
    const result = await verifyOtp(phone, code, slug);
    await setStoredAccessToken(result.accessToken);
    setAccessToken(result.accessToken);

    const profile = await fetchMe(result.accessToken);
    setMe(profile);
    setPendingPhone(null);

    if (profile.clubId && slug) {
      const snapshot: ClubSnapshot = {
        id: profile.clubId,
        name: slug,
        plan: "free",
      };
      await setStoredClubSnapshot(snapshot);
      setClub(snapshot);
    }

    setStatus("authenticated");
  }, []);

  const signOut = useCallback(async () => {
    await clearSessionStorage();
    setAccessToken(null);
    setMe(null);
    setClub(null);
    setPendingPhone(null);
    setStatus("unauthenticated");
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      status,
      accessToken,
      me,
      club,
      clubSlug,
      pendingPhone,
      setPendingPhone,
      requestOtp,
      confirmOtp,
      signOut,
      refreshSession,
    }),
    [
      status,
      accessToken,
      me,
      club,
      clubSlug,
      pendingPhone,
      requestOtp,
      confirmOtp,
      signOut,
      refreshSession,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }

  return context;
}
