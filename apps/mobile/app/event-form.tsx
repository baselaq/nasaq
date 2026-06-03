import { useCallback, useEffect, useState } from "react";
import { Alert, ScrollView, StyleSheet, Text, View } from "react-native";
import { Redirect, router, useLocalSearchParams } from "expo-router";
import {
  ApiError,
  createEvent,
  createEventSeries,
  deleteEvent,
  fetchEvent,
  fetchTeams,
  updateEvent,
  type EventInput,
  type SeriesScope,
  type Team,
} from "@/lib/api-client";
import { useAuth } from "@/lib/auth-context";
import { useTeamScope } from "@/lib/team-context";
import { Button } from "@/components/ui/button";
import { ErrorBanner } from "@/components/ui/error-banner";
import { ScreenContainer } from "@/components/ui/screen-container";
import { ScreenHeader } from "@/components/ui/screen-header";
import { TextField } from "@/components/ui/text-field";
import { useI18n } from "@/i18n/i18n-context";
import { colors, spacing } from "@/theme/tokens";

export default function EventFormScreen() {
  const { eventId } = useLocalSearchParams<{ eventId?: string }>();
  const isEditing = Boolean(eventId);
  const { status, accessToken, selectedClub } = useAuth();
  const { activeTeamId } = useTeamScope();
  const { t, isRtl } = useI18n();

  const [teams, setTeams] = useState<Team[]>([]);
  const [title, setTitle] = useState("");
  const [type, setType] = useState<EventInput["type"]>("training");
  const [startAt, setStartAt] = useState("");
  const [endAt, setEndAt] = useState("");
  const [location, setLocation] = useState("");
  const [mapsUrl, setMapsUrl] = useState("");
  const [teamId, setTeamId] = useState<string | null>(activeTeamId);
  const [seriesId, setSeriesId] = useState<string | null>(null);
  const [recurring, setRecurring] = useState(false);
  const [weekCount, setWeekCount] = useState("8");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const textAlign = isRtl ? "right" : "left";

  useEffect(() => {
    if (!accessToken) {
      return;
    }
    void fetchTeams(accessToken, selectedClub?.slug).then(setTeams);
  }, [accessToken, selectedClub?.slug]);

  const loadEvent = useCallback(async () => {
    if (!accessToken || !eventId) {
      return;
    }

    const row = await fetchEvent(eventId, accessToken, selectedClub?.slug);
    setTitle(row.title);
    setType(row.type as EventInput["type"]);
    setStartAt(row.startAt);
    setEndAt(row.endAt);
    setLocation(row.location ?? "");
    setMapsUrl(row.mapsUrl ?? "");
    setTeamId(row.teamId);
    setSeriesId(row.seriesId ?? null);
  }, [accessToken, eventId, selectedClub?.slug]);

  useEffect(() => {
    if (isEditing) {
      void loadEvent().catch(() => {
        setError(t("genericError"));
      });
    }
  }, [isEditing, loadEvent, t]);

  if (status === "unauthenticated") {
    return <Redirect href="/login" />;
  }

  async function saveWithScope(scope: SeriesScope) {
    if (!accessToken) {
      return;
    }

    setLoading(true);
    setError(null);

    const payload: EventInput = {
      title: title.trim(),
      type,
      startAt,
      endAt,
      teamId,
      location: location.trim() || null,
      mapsUrl: mapsUrl.trim() || null,
    };

    try {
      if (isEditing && eventId) {
        await updateEvent(eventId, payload, accessToken, selectedClub?.slug, scope);
      } else if (recurring) {
        const count = Number.parseInt(weekCount, 10) || 8;
        await createEventSeries(
          {
            ...payload,
            seriesStart: startAt,
            seriesEnd: endAt,
            weekCount: count,
          },
          accessToken,
          selectedClub?.slug,
        );
      } else {
        await createEvent(payload, accessToken, selectedClub?.slug);
      }
      router.replace("/(tabs)/events");
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : t("genericError"));
    } finally {
      setLoading(false);
    }
  }

  function handleSave() {
    if (isEditing && seriesId) {
      Alert.alert(t("seriesScopeTitle"), t("seriesScopeEditMessage"), [
        { text: t("seriesScopeOne"), onPress: () => void saveWithScope("one") },
        { text: t("seriesScopeFuture"), onPress: () => void saveWithScope("future") },
        { text: t("seriesScopeAll"), onPress: () => void saveWithScope("all") },
        { text: t("cancel"), style: "cancel" },
      ]);
      return;
    }

    void saveWithScope("one");
  }

  function handleDelete() {
    if (!accessToken || !eventId) {
      return;
    }

    const runDelete = (scope: SeriesScope) => {
      void deleteEvent(eventId, accessToken, selectedClub?.slug, scope)
        .then(() => {
          router.replace("/(tabs)/events");
        })
        .catch((caught) => {
          setError(caught instanceof ApiError ? caught.message : t("genericError"));
        });
    };

    if (seriesId) {
      Alert.alert(t("seriesScopeTitle"), t("seriesScopeDeleteMessage"), [
        { text: t("seriesScopeOne"), onPress: () => runDelete("one") },
        { text: t("seriesScopeFuture"), onPress: () => runDelete("future") },
        { text: t("seriesScopeAll"), onPress: () => runDelete("all") },
        { text: t("cancel"), style: "cancel" },
      ]);
      return;
    }

    runDelete("one");
  }

  return (
    <ScrollView contentInsetAdjustmentBehavior="automatic">
      <ScreenContainer>
        <ScreenHeader
          title={isEditing ? t("eventEditTitle") : t("eventCreateTitle")}
        />
        {error ? <ErrorBanner message={error} /> : null}
        <TextField label={t("eventTitleLabel")} value={title} onChangeText={setTitle} />
        <TextField
          label={t("eventStartLabel")}
          value={startAt}
          onChangeText={setStartAt}
          placeholder="2026-06-01T18:00:00.000Z"
        />
        <TextField
          label={t("eventEndLabel")}
          value={endAt}
          onChangeText={setEndAt}
          placeholder="2026-06-01T19:30:00.000Z"
        />
        <TextField
          label={t("eventLocationLabel")}
          value={location}
          onChangeText={setLocation}
        />
        <TextField label={t("eventMapsLabel")} value={mapsUrl} onChangeText={setMapsUrl} />
        <Text style={[styles.label, { textAlign }]}>{t("eventTeamLabel")}</Text>
        <View style={styles.teamList}>
          <Button
            label={t("eventClubWide")}
            variant={teamId === null ? "primary" : "ghost"}
            onPress={() => {
              setTeamId(null);
            }}
          />
          {teams.map((team) => (
            <Button
              key={team.id}
              label={team.name}
              variant={teamId === team.id ? "primary" : "ghost"}
              onPress={() => {
                setTeamId(team.id);
              }}
            />
          ))}
        </View>
        {!isEditing ? (
          <Button
            label={recurring ? t("eventRecurringOn") : t("eventRecurringOff")}
            variant="ghost"
            onPress={() => {
              setRecurring((value) => !value);
            }}
          />
        ) : null}
        {recurring && !isEditing ? (
          <TextField
            label={t("eventWeekCountLabel")}
            value={weekCount}
            onChangeText={setWeekCount}
            keyboardType="number-pad"
          />
        ) : null}
        <Button
          label={loading ? t("loading") : t("eventSave")}
          onPress={() => {
            handleSave();
          }}
        />
        {isEditing ? (
          <Button
            label={t("eventDelete")}
            variant="ghost"
            onPress={() => {
              handleDelete();
            }}
          />
        ) : null}
      </ScreenContainer>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  label: { fontWeight: "600", color: colors.text },
  teamList: { gap: spacing.sm },
});
