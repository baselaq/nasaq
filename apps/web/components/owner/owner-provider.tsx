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
  clearOwnerSession,
  getActiveOwnerClub,
  getOwnerAccessToken,
  setActiveOwnerClub,
  setOwnerAccessToken,
  type OwnerClubSnapshot,
} from "@/lib/owner-token-storage";

type OwnerContextValue = {
  status: "loading" | "unauthenticated" | "authenticated";
  accessToken: string | null;
  activeClub: OwnerClubSnapshot | null;
  signIn: (token: string) => Promise<void>;
  selectClub: (club: OwnerClubSnapshot) => Promise<void>;
  signOut: () => Promise<void>;
};

const OwnerContext = createContext<OwnerContextValue | null>(null);

export function OwnerProvider({ children }: PropsWithChildren) {
  const [status, setStatus] = useState<OwnerContextValue["status"]>("loading");
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [activeClub, setActiveClubState] = useState<OwnerClubSnapshot | null>(
    null,
  );

  const hydrate = useCallback(async () => {
    const [token, club] = await Promise.all([
      getOwnerAccessToken(),
      getActiveOwnerClub(),
    ]);
    setAccessToken(token);
    setActiveClubState(club);
    setStatus(token ? "authenticated" : "unauthenticated");
  }, []);

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  const signIn = useCallback(async (token: string) => {
    await setOwnerAccessToken(token);
    setAccessToken(token);
    setStatus("authenticated");
  }, []);

  const selectClub = useCallback(async (club: OwnerClubSnapshot) => {
    await setActiveOwnerClub(club);
    setActiveClubState(club);
  }, []);

  const signOut = useCallback(async () => {
    await clearOwnerSession();
    setAccessToken(null);
    setActiveClubState(null);
    setStatus("unauthenticated");
  }, []);

  const value = useMemo<OwnerContextValue>(
    () => ({
      status,
      accessToken,
      activeClub,
      signIn,
      selectClub,
      signOut,
    }),
    [status, accessToken, activeClub, signIn, selectClub, signOut],
  );

  return (
    <OwnerContext.Provider value={value}>{children}</OwnerContext.Provider>
  );
}

export function useOwner(): OwnerContextValue {
  const context = useContext(OwnerContext);
  if (!context) {
    throw new Error("useOwner must be used within OwnerProvider");
  }

  return context;
}

export function useRequireOwnerClub(redirectTo = "/1878/clubs") {
  const router = useRouter();
  const owner = useOwner();

  useEffect(() => {
    if (owner.status === "loading") {
      return;
    }

    if (owner.status === "unauthenticated") {
      router.replace("/1878");
      return;
    }

    if (!owner.activeClub) {
      router.replace(redirectTo);
    }
  }, [owner.status, owner.activeClub, redirectTo, router]);

  return owner;
}

export function useRequireOwnerAuth() {
  const router = useRouter();
  const owner = useOwner();

  useEffect(() => {
    if (owner.status === "loading") {
      return;
    }

    if (owner.status === "unauthenticated") {
      router.replace("/1878");
    }
  }, [owner.status, router]);

  return owner;
}
