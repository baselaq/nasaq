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
