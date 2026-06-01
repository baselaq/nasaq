import { useCallback, useEffect, useState } from "react";
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { router } from "expo-router";
import {
  ApiError,
  redeemInviteCode,
  searchClubPicker,
  type ClubPickerResult,
} from "@/lib/api-client";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import { ErrorBanner } from "@/components/ui/error-banner";
import { ScreenContainer } from "@/components/ui/screen-container";
import { ScreenHeader } from "@/components/ui/screen-header";
import { TextField } from "@/components/ui/text-field";
import { useI18n } from "@/i18n/i18n-context";
import { colors, spacing } from "@/theme/tokens";

export default function ClubPickerScreen() {
  const { t, isRtl } = useI18n();
  const { selectClub } = useAuth();
  const [search, setSearch] = useState("");
  const [inviteCode, setInviteCode] = useState("");
  const [results, setResults] = useState<ClubPickerResult[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [redeemLoading, setRedeemLoading] = useState(false);

  const loadResults = useCallback(async (query: string) => {
    setLoading(true);
    setError(null);

    try {
      const clubs = await searchClubPicker(query);
      setResults(clubs);
    } catch (caught) {
      setError(
        caught instanceof ApiError ? caught.message : t("genericError"),
      );
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadResults(search);
    }, 300);

    return () => clearTimeout(timer);
  }, [search, loadResults]);

  async function handleSelectClub(club: ClubPickerResult) {
    await selectClub({
      slug: club.slug,
      name: club.name,
      city: club.city,
      logoUrl: club.logoUrl,
    });
    router.replace("/login");
  }

  async function handleRedeemInvite() {
    if (!inviteCode.trim()) {
      setError(t("inviteCodeRequired"));
      return;
    }

    setRedeemLoading(true);
    setError(null);

    try {
      const club = await redeemInviteCode(inviteCode.trim());
      await handleSelectClub(club);
    } catch (caught) {
      setError(
        caught instanceof ApiError ? caught.message : t("genericError"),
      );
    } finally {
      setRedeemLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={styles.flex}
    >
      <ScrollView contentInsetAdjustmentBehavior="automatic">
        <ScreenContainer>
          <ScreenHeader
            title={t("clubPickerTitle")}
            subtitle={t("clubPickerSubtitle")}
          />

          {error ? <ErrorBanner message={error} /> : null}

          <TextField
            label={t("clubSearchLabel")}
            placeholder={t("clubSearchPlaceholder")}
            value={search}
            onChangeText={setSearch}
          />

          {loading ? (
            <Text style={styles.hint}>{t("loading")}</Text>
          ) : results.length === 0 ? (
            <Text style={[styles.hint, { textAlign: isRtl ? "right" : "left" }]}>
              {t("clubSearchEmpty")}
            </Text>
          ) : (
            <FlatList
              data={results}
              keyExtractor={(item) => item.slug}
              scrollEnabled={false}
              renderItem={({ item }) => (
                <Pressable
                  style={styles.clubRow}
                  onPress={() => {
                    void handleSelectClub(item);
                  }}
                >
                  <Text style={styles.clubName}>{item.name}</Text>
                  {item.city ? (
                    <Text style={styles.clubMeta}>{item.city}</Text>
                  ) : null}
                </Pressable>
              )}
            />
          )}

          <View style={styles.inviteSection}>
            <TextField
              label={t("inviteCodeLabel")}
              placeholder={t("inviteCodePlaceholder")}
              value={inviteCode}
              onChangeText={setInviteCode}
              autoCapitalize="characters"
            />
            <Button
              label={t("joinWithInviteCode")}
              loading={redeemLoading}
              onPress={() => {
                void handleRedeemInvite();
              }}
            />
          </View>
        </ScreenContainer>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  hint: {
    color: colors.textMuted,
    marginVertical: spacing.sm,
  },
  clubRow: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: spacing.md,
    marginBottom: spacing.sm,
    backgroundColor: colors.surface,
  },
  clubName: {
    color: colors.text,
    fontWeight: "600",
    fontSize: 16,
  },
  clubMeta: {
    color: colors.textMuted,
    marginTop: spacing.xs,
  },
  inviteSection: {
    marginTop: spacing.lg,
    gap: spacing.md,
  },
});
