import type { MemberEntity } from "../entities/member.entity.js";

export function membersToCsv(members: MemberEntity[]): string {
  const header = [
    "name",
    "dob",
    "contact_phone",
    "guardian_phone",
    "sport",
    "status",
    "team_names",
  ];

  const lines = [header.join(",")];

  for (const member of members) {
    const teamNames = member.teams?.map((team) => team.name).join("|") ?? "";
    lines.push(
      [
        escapeCsv(member.name),
        escapeCsv(member.dob),
        escapeCsv(member.contactPhone),
        escapeCsv(member.guardianPhone ?? ""),
        escapeCsv(member.sport),
        escapeCsv(member.status),
        escapeCsv(teamNames),
      ].join(","),
    );
  }

  return `${lines.join("\n")}\n`;
}

function escapeCsv(value: string): string {
  if (/[",\n]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}
