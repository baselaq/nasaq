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
import {
  bootstrapClub,
  fetchMe,
  sendOtp,
  verifyOtp,
  type MeResponse,
} from "@/lib/api-client";
import {
  clearSessionStorage,
  getStoredAccessToken,
  getStoredClubSnapshot,
  setStoredAccessToken,
  setStoredClubSnapshot,
  type ClubSnapshot,
} from "@/lib/token-storage";

export type AuthStatus =
  | "loading"
  | "unauthenticated"
  | "needs-club-setup"
  | "authenticated";

type AuthContextValue = {
  status: AuthStatus;
  accessToken: string | null;
  me: MeResponse | null;
  club: ClubSnapshot | null;
  pendingPhone: string | null;
  setPendingPhone: (phone: string | null) => void;
  requestOtp: (phone: string) => Promise<void>;
  confirmOtp: (phone: string, code: string) => Promise<void>;
  createClub: (name: string) => Promise<void>;
  signOut: () => Promise<void>;
  refreshSession: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

function resolveStatus(me: MeResponse | null): AuthStatus {
  if (!me) {
    return "unauthenticated";
  }

  if (!me.clubId) {
    return "needs-club-setup";
  }

  return "authenticated";
}

export function AuthProvider({ children }: PropsWithChildren) {
  const [status, setStatus] = useState<AuthStatus>("loading");
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [me, setMe] = useState<MeResponse | null>(null);
  const [club, setClub] = useState<ClubSnapshot | null>(null);
  const [pendingPhone, setPendingPhone] = useState<string | null>(null);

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
      setStatus(resolveStatus(profile));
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
    await sendOtp(phone);
    setPendingPhone(phone);
  }, []);

  const confirmOtp = useCallback(async (phone: string, code: string) => {
    const result = await verifyOtp(phone, code);
    await setStoredAccessToken(result.accessToken);
    setAccessToken(result.accessToken);

    const profile = await fetchMe(result.accessToken);
    setMe(profile);
    setPendingPhone(null);
    setStatus(
      result.requiresClubSetup || !profile.clubId
        ? "needs-club-setup"
        : "authenticated",
    );
  }, []);

  const createClub = useCallback(
    async (name: string) => {
      if (!accessToken) {
        throw new Error("Missing access token");
      }

      const result = await bootstrapClub(name, accessToken);
      await setStoredAccessToken(result.accessToken);
      await setStoredClubSnapshot(result.club);
      setAccessToken(result.accessToken);
      setClub(result.club);

      const profile = await fetchMe(result.accessToken);
      setMe(profile);
      setStatus("authenticated");
    },
    [accessToken],
  );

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
      pendingPhone,
      setPendingPhone,
      requestOtp,
      confirmOtp,
      createClub,
      signOut,
      refreshSession,
    }),
    [
      status,
      accessToken,
      me,
      club,
      pendingPhone,
      requestOtp,
      confirmOtp,
      createClub,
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
