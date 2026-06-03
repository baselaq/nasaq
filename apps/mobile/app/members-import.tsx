import { useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import * as DocumentPicker from "expo-document-picker";
import * as FileSystem from "expo-file-system";
import * as Sharing from "expo-sharing";
import { Redirect, router } from "expo-router";
import { ApiError, importMembers } from "@/lib/api-client";
import {
  guessColumnMapping,
  isNasaqTemplate,
  MEMBER_CSV_FIELDS,
  MEMBER_CSV_TEMPLATE_HEADER,
  parseCsv,
  rowsFromMapping,
  type CsvColumnMapping,
  type MemberCsvFieldKey,
} from "@/lib/csv-util";
import { useAuth } from "@/lib/auth-context";
import { useNetworkStatus } from "@/hooks/use-network-status";
import { Button } from "@/components/ui/button";
import { ErrorBanner } from "@/components/ui/error-banner";
import { ScreenContainer } from "@/components/ui/screen-container";
import { ScreenHeader } from "@/components/ui/screen-header";
import { useI18n } from "@/i18n/i18n-context";
import { colors, spacing } from "@/theme/tokens";

export default function MembersImportScreen() {
  const { status, accessToken, selectedClub } = useAuth();
  const { isOnline } = useNetworkStatus();
  const { t, isRtl } = useI18n();
  const [csvText, setCsvText] = useState<string | null>(null);
  const [csvHeaders, setCsvHeaders] = useState<string[]>([]);
  const [mapping, setMapping] = useState<CsvColumnMapping | null>(null);
  const [needsMapping, setNeedsMapping] = useState(false);
  const [errors, setErrors] = useState<
    Array<{ row: number; field: string; message: string }>
  >([]);
  const [importedCount, setImportedCount] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const textAlign = isRtl ? "right" : "left";

  if (status === "unauthenticated") {
    return <Redirect href="/login" />;
  }

  async function downloadTemplate() {
    const path = `${FileSystem.cacheDirectory}nasaq-members-template.csv`;
    await FileSystem.writeAsStringAsync(path, `${MEMBER_CSV_TEMPLATE_HEADER}\n`);
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(path);
    }
  }

  async function pickFile() {
    if (!isOnline) {
      setError(t("offlineWriteBlocked"));
      return;
    }

    const result = await DocumentPicker.getDocumentAsync({
      type: ["text/csv", "text/comma-separated-values", "text/plain"],
      copyToCacheDirectory: true,
    });

    if (result.canceled || !result.assets[0]?.uri) {
      return;
    }

    const content = await FileSystem.readAsStringAsync(result.assets[0].uri);
    setCsvText(content);
    const parsed = parseCsv(content);
    setCsvHeaders(parsed.headers);
    const guessed = guessColumnMapping(parsed.headers);
    setMapping(guessed);
    setNeedsMapping(!isNasaqTemplate(parsed.headers));
    setImportedCount(null);
    setErrors([]);
  }

  function cycleMapping(field: MemberCsvFieldKey) {
    if (!mapping || csvHeaders.length === 0) {
      return;
    }

    const options = [null, ...csvHeaders];
    const currentIndex = options.indexOf(mapping[field]);
    const next = options[(currentIndex + 1) % options.length] ?? null;
    setMapping({ ...mapping, [field]: next });
  }

  async function runImport() {
    if (!accessToken || !csvText || !mapping) {
      return;
    }

    setError(null);
    const parsed = parseCsv(csvText);
    const rows = rowsFromMapping(parsed, mapping).filter((row) => row.name.trim());

    try {
      const result = await importMembers(rows, accessToken, selectedClub?.slug);
      setImportedCount(result.importedCount);
      setErrors(result.errors);
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : t("genericError"));
    }
  }

  return (
    <ScrollView contentInsetAdjustmentBehavior="automatic">
      <ScreenContainer>
        <ScreenHeader title={t("importMembersTitle")} />
        {error ? <ErrorBanner message={error} /> : null}
        <Button
          label={t("importMembersDownloadTemplate")}
          variant="ghost"
          onPress={() => {
            void downloadTemplate();
          }}
        />
        <Button
          label={t("importMembersPickFile")}
          onPress={() => {
            void pickFile();
          }}
        />
        {mapping && needsMapping ? (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { textAlign }]}>
              {t("importMembersMapColumns")}
            </Text>
            <Text style={[styles.hint, { textAlign }]}>{t("importMembersMapHint")}</Text>
            {MEMBER_CSV_FIELDS.map((field) => (
              <Pressable
                key={field.key}
                accessibilityRole="button"
                onPress={() => {
                  cycleMapping(field.key);
                }}
                style={styles.mapRow}
              >
                <Text style={{ textAlign }}>
                  {t(field.labelKey)} → {mapping[field.key] ?? t("importMembersUnmapped")}
                </Text>
              </Pressable>
            ))}
          </View>
        ) : null}
        {csvText ? (
          <Button
            label={t("importMembersConfirm")}
            onPress={() => {
              void runImport();
            }}
          />
        ) : null}
        {importedCount !== null ? (
          <Text style={[styles.result, { textAlign }]}>
            {t("importMembersResult").replace("{count}", String(importedCount))}
          </Text>
        ) : null}
        {errors.length > 0 ? (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { textAlign }]}>
              {t("importMembersErrors")}
            </Text>
            {errors.map((row) => (
              <Text key={`${row.row}-${row.field}`} style={{ textAlign }}>
                Row {row.row}: {row.message}
              </Text>
            ))}
          </View>
        ) : null}
        <Button
          label={t("membersTitle")}
          variant="ghost"
          onPress={() => {
            router.back();
          }}
        />
      </ScreenContainer>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  section: { gap: spacing.xs },
  sectionTitle: { fontWeight: "700", color: colors.text },
  hint: { color: colors.textMuted, fontSize: 13 },
  mapRow: {
    backgroundColor: colors.surface,
    borderRadius: 8,
    padding: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  result: { color: colors.primary, fontWeight: "600" },
});
