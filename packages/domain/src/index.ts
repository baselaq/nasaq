export const domainVersion = "0.0.1";

export {
  canAddMember,
  canAddTeam,
  featureEnabled,
} from "./subscription-gating/index";
export type {
  ClubLimits,
  Feature,
  GateResult,
  Plan,
} from "./subscription-gating/index";
export {
  isMinorMember,
  memberAgeYears,
  resolveNotificationPhone,
  validateCreateMemberInput,
} from "./member-roster/index";
export type {
  MemberInput,
  MemberRecord,
  MemberStatus,
} from "./member-roster/index";
export {
  isInvoicePayable,
  transitionInvoiceStatus,
} from "./fee-billing/index";
export type {
  InvoiceStatus,
  InvoiceTransition,
} from "./fee-billing/index";
