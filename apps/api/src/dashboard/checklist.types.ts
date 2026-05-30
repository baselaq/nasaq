export const CHECKLIST_ITEM_IDS = [
  "create-first-team",
  "import-members",
  "create-first-event",
  "invite-coach",
] as const;

export type ChecklistItemId = (typeof CHECKLIST_ITEM_IDS)[number];

export type OnboardingChecklistSettings = {
  dismissed: ChecklistItemId[];
};

export type ChecklistItemState = {
  id: ChecklistItemId;
  completed: boolean;
  dismissed: boolean;
};
