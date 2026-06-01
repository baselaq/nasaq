import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type PropsWithChildren,
} from "react";
import { fetchMeTeams, type MeTeam } from "@/lib/api-client";
import { useAuth } from "@/lib/auth-context";

type TeamContextValue = {
  teams: MeTeam[];
  activeTeamId: string | null;
  setActiveTeamId: (teamId: string | null) => void;
  loading: boolean;
  refreshTeams: () => Promise<void>;
};

const TeamContext = createContext<TeamContextValue | null>(null);

export function TeamProvider({ children }: PropsWithChildren) {
  const { accessToken, selectedClub, status } = useAuth();
  const [teams, setTeams] = useState<MeTeam[]>([]);
  const [activeTeamId, setActiveTeamId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const refreshTeams = useCallback(async () => {
    if (!accessToken || status !== "authenticated") {
      setTeams([]);
      setActiveTeamId(null);
      return;
    }

    setLoading(true);
    try {
      const list = await fetchMeTeams(accessToken, selectedClub?.slug);
      setTeams(list);
      if (
        activeTeamId &&
        !list.some((team) => team.id === activeTeamId)
      ) {
        setActiveTeamId(null);
      }
    } catch {
      setTeams([]);
    } finally {
      setLoading(false);
    }
  }, [accessToken, selectedClub?.slug, status]);

  useEffect(() => {
    void refreshTeams();
  }, [refreshTeams]);

  const value = useMemo<TeamContextValue>(
    () => ({
      teams,
      activeTeamId,
      setActiveTeamId,
      loading,
      refreshTeams,
    }),
    [teams, activeTeamId, loading, refreshTeams],
  );

  return (
    <TeamContext.Provider value={value}>{children}</TeamContext.Provider>
  );
}

export function useTeamScope(): TeamContextValue {
  const context = useContext(TeamContext);
  if (!context) {
    throw new Error("useTeamScope must be used within TeamProvider");
  }

  return context;
}
