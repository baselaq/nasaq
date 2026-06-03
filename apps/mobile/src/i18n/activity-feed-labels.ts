import type { ActivityFeedItem } from "@/lib/api-client";
import type { TranslationKey } from "./i18n-context";

export function formatActivityFeedLine(
  item: ActivityFeedItem,
  t: (key: TranslationKey) => string,
): string {
  if (item.summary?.trim()) {
    return item.summary;
  }

  const name = String(item.payload.name ?? "").trim();
  const title = String(item.payload.title ?? "").trim();
  const status = String(item.payload.status ?? "").trim();
  const referenceCode = String(item.payload.referenceCode ?? "").trim();

  switch (item.type) {
    case "member_created":
      return name
        ? `${t("activityMemberCreated")}: ${name}`
        : t("activityMemberCreated");
    case "member_self_registered":
      return name
        ? `${t("activityMemberSelfRegistered")}: ${name}`
        : t("activityMemberSelfRegistered");
    case "event_created":
      return title
        ? `${t("activityEventCreated")}: ${title}`
        : t("activityEventCreated");
    case "rsvp_received":
      return status
        ? `${t("activityRsvpReceived")}: ${status}`
        : t("activityRsvpReceived");
    case "invoice_created":
      return referenceCode
        ? `${t("activityInvoiceCreated")} (${referenceCode})`
        : t("activityInvoiceCreated");
    case "payment_pending":
      return referenceCode
        ? `${t("activityPaymentPending")} (${referenceCode})`
        : t("activityPaymentPending");
    case "payment_confirmed":
      return referenceCode
        ? `${t("activityPaymentConfirmed")} (${referenceCode})`
        : t("activityPaymentConfirmed");
    case "announcement_published":
      return t("activityAnnouncementPublished");
    default:
      return item.type.replaceAll("_", " ");
  }
}

export const quickActionLabelKeys: Record<string, TranslationKey> = {
  "add-member": "quickActionAddMember",
  "record-payment": "quickActionRecordPayment",
  "create-event": "quickActionCreateEvent",
  announce: "quickActionAnnounce",
};
