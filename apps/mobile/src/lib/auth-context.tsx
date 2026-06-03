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
  fetchMe,
  sendOtp,
  verifyOtp,
  type MeResponse,
} from "@/lib/api-client";
import { registerPushIfPossible } from "@/lib/push-registration";
import {
  clearSessionStorage,
  clearStoredAccessToken,
  getStoredAccessToken,
  getStoredClubSlug,
  getStoredClubSnapshot,
  setStoredAccessToken,
  setStoredClubSnapshot,
  type ClubSnapshot,
} from "@/lib/token-storage";

export type AuthStatus =
  | "loading"
  | "needs-club-picker"
  | "unauthenticated"
  | "authenticated";

type AuthContextValue = {
  status: AuthStatus;
  accessToken: string | null;
  me: MeResponse | null;
  selectedClub: ClubSnapshot | null;
  pendingPhone: string | null;
  setPendingPhone: (phone: string | null) => void;
  selectClub: (club: ClubSnapshot) => Promise<void>;
  clearSelectedClub: () => Promise<void>;
  requestOtp: (phone: string) => Promise<void>;
  confirmOtp: (phone: string, code: string) => Promise<void>;
  signOut: () => Promise<void>;
  refreshSession: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

function resolveStatus(
  hasClub: boolean,
  me: MeResponse | null,
): AuthStatus {
  if (!hasClub) {
    return "needs-club-picker";
  }

  if (!me) {
    return "unauthenticated";
  }

  return "authenticated";
}

export function AuthProvider({ children }: PropsWithChildren) {
  const [status, setStatus] = useState<AuthStatus>("loading");
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [me, setMe] = useState<MeResponse | null>(null);
  const [selectedClub, setSelectedClub] = useState<ClubSnapshot | null>(null);
  const [pendingPhone, setPendingPhone] = useState<string | null>(null);

  const refreshSession = useCallback(async () => {
    const [token, storedClub, storedSlug] = await Promise.all([
      getStoredAccessToken(),
      getStoredClubSnapshot(),
      getStoredClubSlug(),
    ]);

    const club =
      storedClub ??
      (storedSlug
        ? ({ slug: storedSlug, name: storedSlug } satisfies ClubSnapshot)
        : null);

    if (!club?.slug) {
      setAccessToken(null);
      setMe(null);
      setSelectedClub(null);
      setStatus("needs-club-picker");
      return;
    }

    setSelectedClub(storedClub ?? club);

    if (!token) {
      setAccessToken(null);
      setMe(null);
      setStatus("unauthenticated");
      return;
    }

    try {
      const profile = await fetchMe(token, club.slug);
      setAccessToken(token);
      setMe(profile);
      setStatus(resolveStatus(true, profile));
      void registerPushIfPossible(token, club.slug);
    } catch {
      await clearSessionStorage();
      setAccessToken(null);
      setMe(null);
      setSelectedClub(club);
      setStatus("unauthenticated");
    }
  }, []);

  useEffect(() => {
    void refreshSession();
  }, [refreshSession]);

  const selectClub = useCallback(async (club: ClubSnapshot) => {
    await setStoredClubSnapshot(club);
    setSelectedClub(club);
    setStatus("unauthenticated");
  }, []);

  const clearSelectedClub = useCallback(async () => {
    await clearSessionStorage();
    setAccessToken(null);
    setMe(null);
    setSelectedClub(null);
    setPendingPhone(null);
    setStatus("needs-club-picker");
  }, []);

  const requestOtp = useCallback(
    async (phone: string) => {
      if (!selectedClub?.slug) {
        throw new Error("No club selected");
      }

      await sendOtp(phone, selectedClub.slug);
      setPendingPhone(phone);
    },
    [selectedClub?.slug],
  );

  const confirmOtp = useCallback(
    async (phone: string, code: string) => {
      if (!selectedClub?.slug) {
        throw new Error("No club selected");
      }

      const result = await verifyOtp(phone, code, selectedClub.slug);
      await setStoredAccessToken(result.accessToken);
      setAccessToken(result.accessToken);

      const profile = await fetchMe(result.accessToken, selectedClub.slug);
      setMe(profile);
      setPendingPhone(null);
      setStatus("authenticated");
      void registerPushIfPossible(result.accessToken, selectedClub.slug);
    },
    [selectedClub?.slug],
  );

  const signOut = useCallback(async () => {
    const club = selectedClub ?? (await getStoredClubSnapshot());
    await clearStoredAccessToken();
    setAccessToken(null);
    setMe(null);
    setPendingPhone(null);

    if (club?.slug) {
      setSelectedClub(club);
      setStatus("unauthenticated");
      return;
    }

    setSelectedClub(null);
    setStatus("needs-club-picker");
  }, [selectedClub]);

  const value = useMemo<AuthContextValue>(
    () => ({
      status,
      accessToken,
      me,
      selectedClub,
      pendingPhone,
      setPendingPhone,
      selectClub,
      clearSelectedClub,
      requestOtp,
      confirmOtp,
      signOut,
      refreshSession,
    }),
    [
      status,
      accessToken,
      me,
      selectedClub,
      pendingPhone,
      selectClub,
      clearSelectedClub,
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
