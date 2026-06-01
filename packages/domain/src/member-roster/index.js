export function memberAgeYears(dob, asOf = new Date()) {
    const birth = typeof dob === "string" ? new Date(dob) : dob;
    let age = asOf.getFullYear() - birth.getFullYear();
    const monthDiff = asOf.getMonth() - birth.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && asOf.getDate() < birth.getDate())) {
        age -= 1;
    }
    return age;
}
export function isMinorMember(dob, asOf = new Date()) {
    return memberAgeYears(dob, asOf) < 18;
}
export function validateCreateMemberInput(input, asOf = new Date()) {
    if (isMinorMember(input.dob, asOf) && !input.guardianPhone?.trim()) {
        return { ok: false, code: "guardian_required" };
    }
    return { ok: true };
}
export function resolveNotificationPhone(member, asOf = new Date()) {
    if (isMinorMember(member.dob, asOf)) {
        return member.guardianPhone;
    }
    return member.contactPhone;
}
