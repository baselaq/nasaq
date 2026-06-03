import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Redirect } from "expo-router";
import {
  ApiError,
  confirmInvoice,
  fetchFeeDashboardStats,
  fetchFeeTypes,
  fetchInvoices,
  fetchMembers,
  fetchPendingInvoices,
  recordCashPayment,
  rejectInvoice,
  type FeeDashboardStats,
  type FeeType,
  type Invoice,
  type Member,
} from "@/lib/api-client";
import { useAuth } from "@/lib/auth-context";
import { canManageFees } from "@/lib/role-access";
import { Button } from "@/components/ui/button";
import { ErrorBanner } from "@/components/ui/error-banner";
import { ScreenContainer } from "@/components/ui/screen-container";
import { ScreenHeader } from "@/components/ui/screen-header";
import { useI18n } from "@/i18n/i18n-context";
import { colors, radius, spacing } from "@/theme/tokens";

export default function FeesScreen() {
  const { status, accessToken, selectedClub, me } = useAuth();
  const { t, isRtl } = useI18n();
  const [feeTypes, setFeeTypes] = useState<FeeType[]>([]);
  const [pending, setPending] = useState<Invoice[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [stats, setStats] = useState<FeeDashboardStats | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [error, setError] = useState<string | null>(null);

  const textAlign = isRtl ? "right" : "left";
  const rowDirection = isRtl ? "row-reverse" : "row";

  const memberNameById = useMemo(
    () => new Map(members.map((member) => [member.id, member.name])),
    [members],
  );

  const load = useCallback(async () => {
    if (!accessToken) {
      return;
    }

    setError(null);
    try {
      const [types, pendingRows, allInvoices, memberRows, feeStats] =
        await Promise.all([
          fetchFeeTypes(accessToken, selectedClub?.slug),
          fetchPendingInvoices(accessToken, selectedClub?.slug),
          fetchInvoices(accessToken, selectedClub?.slug),
          fetchMembers(accessToken, {}, selectedClub?.slug),
          fetchFeeDashboardStats(accessToken, selectedClub?.slug),
        ]);
      setFeeTypes(types);
      setPending(pendingRows);
      setInvoices(allInvoices);
      setMembers(memberRows);
      setStats(feeStats);
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : t("genericError"));
    }
  }, [accessToken, selectedClub?.slug, t]);

  useEffect(() => {
    void load();
  }, [load]);

  if (status === "unauthenticated") {
    return <Redirect href="/login" />;
  }

  if (!canManageFees(me)) {
    return <Redirect href="/(tabs)/dashboard" />;
  }

  const filteredInvoices = invoices.filter((invoice) => {
    if (statusFilter !== "all" && invoice.status !== statusFilter) {
      return false;
    }
    if (search.trim()) {
      return invoice.referenceCode
        .toLowerCase()
        .includes(search.trim().toLowerCase());
    }
    return true;
  });

  async function handleConfirm(invoiceId: string) {
    if (!accessToken) {
      return;
    }
    await confirmInvoice(invoiceId, accessToken, selectedClub?.slug);
    await load();
  }

  async function handleReject(invoiceId: string) {
    if (!accessToken) {
      return;
    }
    await rejectInvoice(invoiceId, accessToken, selectedClub?.slug);
    await load();
  }

  async function handleCash(invoiceId: string) {
    if (!accessToken) {
      return;
    }
    await recordCashPayment(invoiceId, accessToken, selectedClub?.slug);
    await load();
  }

  return (
    <ScreenContainer>
      <ScreenHeader title={t("feesTitle")} />
      {error ? <ErrorBanner message={error} /> : null}
      <ScrollView contentContainerStyle={styles.list}>
        {stats ? (
          <View style={[styles.statsRow, { flexDirection: rowDirection }]}>
            <Stat label={t("feesCollected")} value={stats.collectedJod} textAlign={textAlign} />
            <Stat
              label={t("feesOutstanding")}
              value={stats.outstandingJod}
              textAlign={textAlign}
            />
            <Stat label={t("feesOverdue")} value={stats.overdueJod} textAlign={textAlign} />
          </View>
        ) : null}

        <Text style={[styles.sectionTitle, { textAlign }]}>{t("feesPendingTitle")}</Text>
        {pending.length === 0 ? (
          <Text style={[styles.meta, { textAlign }]}>{t("feesNoPending")}</Text>
        ) : (
          pending.map((invoice) => (
            <View key={invoice.id} style={styles.card}>
              <Text style={[styles.title, { textAlign }]}>
                {memberNameById.get(invoice.memberId) ?? invoice.memberId}
              </Text>
              <Text style={[styles.meta, { textAlign }]}>
                {invoice.amountJod} JOD · {invoice.referenceCode}
              </Text>
              <View style={[styles.actions, { flexDirection: rowDirection }]}>
                <Button
                  label={t("feesConfirm")}
                  onPress={() => {
                    void handleConfirm(invoice.id);
                  }}
                />
                <Button
                  label={t("feesReject")}
                  variant="ghost"
                  onPress={() => {
                    void handleReject(invoice.id);
                  }}
                />
              </View>
            </View>
          ))
        )}

        <Text style={[styles.sectionTitle, { textAlign }]}>{t("feesStatusFilter")}</Text>
        <TextInput
          placeholder={t("feesSearchPlaceholder")}
          placeholderTextColor={colors.textMuted}
          value={search}
          onChangeText={setSearch}
          style={[styles.search, { textAlign }]}
        />
        <View style={[styles.chipRow, { flexDirection: rowDirection }]}>
          {["all", "unpaid", "pending_confirmation", "paid", "overdue"].map((value) => (
            <Pressable
              key={value}
              onPress={() => {
                setStatusFilter(value);
              }}
              style={[styles.chip, statusFilter === value ? styles.chipActive : null]}
            >
              <Text style={styles.chipLabel}>{value}</Text>
            </Pressable>
          ))}
        </View>

        {filteredInvoices.map((invoice) => (
          <View key={invoice.id} style={styles.card}>
            <Text style={[styles.title, { textAlign }]}>
              {memberNameById.get(invoice.memberId) ?? invoice.memberId}
            </Text>
            <Text style={[styles.meta, { textAlign }]}>
              {invoice.status} · {invoice.amountJod} JOD · {invoice.referenceCode}
            </Text>
            {invoice.status === "unpaid" || invoice.status === "overdue" ? (
              <Button
                label={t("feesRecordCash")}
                variant="ghost"
                onPress={() => {
                  void handleCash(invoice.id);
                }}
              />
            ) : null}
          </View>
        ))}

        {feeTypes.map((feeType) => (
          <View key={feeType.id} style={styles.card}>
            <Text style={[styles.title, { textAlign }]}>{feeType.name}</Text>
            <Text style={[styles.meta, { textAlign }]}>
              {feeType.defaultAmountJod} JOD
            </Text>
          </View>
        ))}
      </ScrollView>
    </ScreenContainer>
  );
}

function Stat({
  label,
  value,
  textAlign,
}: {
  label: string;
  value: string;
  textAlign: "left" | "right";
}) {
  return (
    <View style={styles.stat}>
      <Text style={[styles.statValue, { textAlign }]}>{value}</Text>
      <Text style={[styles.meta, { textAlign }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.md, paddingBottom: spacing.xl },
  statsRow: { gap: spacing.sm },
  stat: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderCurve: "continuous",
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  statValue: { fontWeight: "700", color: colors.text, fontSize: 16 },
  sectionTitle: { fontWeight: "700", color: colors.text, fontSize: 16 },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderCurve: "continuous",
    padding: spacing.md,
    gap: spacing.xs,
    borderWidth: 1,
    borderColor: colors.border,
  },
  title: { fontSize: 16, fontWeight: "600", color: colors.text },
  meta: { fontSize: 13, color: colors.textMuted },
  actions: { gap: spacing.sm, marginTop: spacing.sm },
  search: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    borderCurve: "continuous",
    padding: spacing.md,
    backgroundColor: colors.surface,
    color: colors.text,
  },
  chipRow: { flexWrap: "wrap", gap: spacing.sm },
  chip: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.full,
    borderCurve: "continuous",
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  chipActive: {
    backgroundColor: colors.primarySurface,
    borderColor: colors.primary,
  },
  chipLabel: { color: colors.textMuted, fontSize: 12 },
});
