export type MemberStatus = "active" | "inactive" | "pending";

export type MemberInput = {
  name: string;
  dob: string;
  contactPhone: string;
  guardianPhone?: string | null;
  sport: string;
  status?: MemberStatus;
  teamIds?: string[];
};

export type MemberRecord = MemberInput & {
  id: string;
  clubId: string;
  status: MemberStatus;
  guardianPhone: string | null;
  teamIds: string[];
  createdAt: string;
};

export function memberAgeYears(dob: string | Date, asOf = new Date()): number {
  const birth = typeof dob === "string" ? new Date(dob) : dob;
  let age = asOf.getFullYear() - birth.getFullYear();
  const monthDiff = asOf.getMonth() - birth.getMonth();

  if (monthDiff < 0 || (monthDiff === 0 && asOf.getDate() < birth.getDate())) {
    age -= 1;
  }

  return age;
}

export function isMinorMember(dob: string | Date, asOf = new Date()): boolean {
  return memberAgeYears(dob, asOf) < 18;
}

export function validateCreateMemberInput(
  input: Pick<MemberInput, "dob" | "guardianPhone">,
  asOf = new Date(),
):
  | { ok: true }
  | { ok: false; code: "guardian_required" } {
  if (isMinorMember(input.dob, asOf) && !input.guardianPhone?.trim()) {
    return { ok: false, code: "guardian_required" };
  }

  return { ok: true };
}

export function resolveNotificationPhone(
  member: Pick<MemberRecord, "dob" | "contactPhone" | "guardianPhone">,
  asOf = new Date(),
): string {
  if (isMinorMember(member.dob, asOf)) {
    return member.guardianPhone!;
  }

  return member.contactPhone;
}
