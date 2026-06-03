import { useCallback, useEffect, useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import * as Clipboard from "expo-clipboard";
import { Redirect, router } from "expo-router";
import {
  fetchAnnouncementShareText,
  fetchAnnouncements,
  type Announcement,
} from "@/lib/api-client";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import { ScreenContainer } from "@/components/ui/screen-container";
import { ScreenHeader } from "@/components/ui/screen-header";
import { useI18n } from "@/i18n/i18n-context";
import { colors, spacing } from "@/theme/tokens";

export default function AnnouncementsScreen() {
  const { status, accessToken, selectedClub } = useAuth();
  const { t, isRtl } = useI18n();
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);

  const loadAnnouncements = useCallback(async () => {
    if (!accessToken) {
      return;
    }

    try {
      const rows = await fetchAnnouncements(accessToken, selectedClub?.slug);
      setAnnouncements(rows);
    } catch {
      setAnnouncements([]);
    }
  }, [accessToken, selectedClub?.slug]);

  useEffect(() => {
    void loadAnnouncements();
  }, [loadAnnouncements]);

  if (status === "unauthenticated") {
    return <Redirect href="/login" />;
  }

  const textAlign = isRtl ? "right" : "left";

  async function copyForWhatsapp(id: string) {
    if (!accessToken) {
      return;
    }
    const payload = await fetchAnnouncementShareText(
      id,
      accessToken,
      selectedClub?.slug,
    );
    await Clipboard.setStringAsync(payload.text);
    Alert.alert(t("whatsappCopied"));
  }

  return (
    <ScreenContainer>
      <ScreenHeader title={t("announcementsTitle")} />
      <Button
        label={t("announcementComposeTitle")}
        onPress={() => {
          router.push("/announcement-form");
        }}
      />
      <ScrollView contentContainerStyle={styles.list}>
        {announcements.map((item) => (
          <View key={item.id} style={styles.card}>
            <Text style={[styles.body, { textAlign }]}>{item.body}</Text>
            <Text style={[styles.meta, { textAlign }]}>
              {new Date(item.createdAt).toLocaleString()}
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                void copyForWhatsapp(item.id);
              }}
            >
              <Text style={styles.copy}>{t("copyForWhatsapp")}</Text>
            </Pressable>
          </View>
        ))}
        {announcements.length === 0 ? (
          <Text style={[styles.meta, { textAlign }]}>{t("announcementsEmpty")}</Text>
        ) : null}
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.md, paddingBottom: spacing.xl },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: spacing.md,
    gap: spacing.xs,
  },
  body: { fontSize: 15, color: colors.text },
  meta: { fontSize: 12, color: colors.textMuted },
  copy: { color: colors.primary, fontWeight: "600", marginTop: spacing.xs },
});
