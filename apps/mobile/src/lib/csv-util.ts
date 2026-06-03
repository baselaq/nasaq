export const MEMBER_CSV_TEMPLATE_HEADER =
  "name,dob,contact_phone,guardian_phone,sport,status,team_names";

export const MEMBER_CSV_FIELDS = [
  { key: "name", labelKey: "csvFieldName" as const },
  { key: "dob", labelKey: "csvFieldDob" as const },
  { key: "contactPhone", labelKey: "csvFieldContactPhone" as const },
  { key: "guardianPhone", labelKey: "csvFieldGuardianPhone" as const },
  { key: "sport", labelKey: "csvFieldSport" as const },
  { key: "status", labelKey: "csvFieldStatus" as const },
  { key: "teamNames", labelKey: "csvFieldTeamNames" as const },
] as const;

export type MemberCsvFieldKey = (typeof MEMBER_CSV_FIELDS)[number]["key"];

export type CsvColumnMapping = Record<MemberCsvFieldKey, string | null>;

function parseCsvLine(line: string): string[] {
  const cells: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const char = line[i]!;
    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
      continue;
    }

    if (char === "," && !inQuotes) {
      cells.push(current.trim());
      current = "";
      continue;
    }

    current += char;
  }

  cells.push(current.trim());
  return cells;
}

export function parseCsv(text: string): { headers: string[]; rows: string[][] } {
  const lines = text
    .replace(/^\uFEFF/, "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length === 0) {
    return { headers: [], rows: [] };
  }

  const headers = parseCsvLine(lines[0]!);
  const rows = lines.slice(1).map(parseCsvLine);
  return { headers, rows };
}

export function guessColumnMapping(headers: string[]): CsvColumnMapping {
  const normalized = headers.map((header) => header.toLowerCase().replace(/\s+/g, "_"));
  const find = (...candidates: string[]) => {
    const index = normalized.findIndex((header) =>
      candidates.some((candidate) => header.includes(candidate)),
    );
    return index >= 0 ? headers[index]! : null;
  };

  return {
    name: find("name", "full_name", "member"),
    dob: find("dob", "birth", "date_of_birth"),
    contactPhone: find("contact", "phone", "mobile"),
    guardianPhone: find("guardian"),
    sport: find("sport"),
    status: find("status"),
    teamNames: find("team"),
  };
}

export function rowsFromMapping(
  parsed: { headers: string[]; rows: string[][] },
  mapping: CsvColumnMapping,
): Array<{
  name: string;
  dob: string;
  contactPhone: string;
  guardianPhone?: string | null;
  sport: string;
  status?: string;
  teamNames?: string;
}> {
  const indexByHeader = new Map(
    parsed.headers.map((header, index) => [header, index]),
  );

  return parsed.rows.map((row) => {
    const value = (header: string | null) => {
      if (!header) {
        return "";
      }
      const index = indexByHeader.get(header);
      return index === undefined ? "" : (row[index] ?? "").trim();
    };

    return {
      name: value(mapping.name),
      dob: value(mapping.dob),
      contactPhone: value(mapping.contactPhone),
      guardianPhone: value(mapping.guardianPhone) || null,
      sport: value(mapping.sport),
      status: value(mapping.status) || undefined,
      teamNames: value(mapping.teamNames) || undefined,
    };
  });
}

export function isNasaqTemplate(headers: string[]): boolean {
  const normalized = headers.map((header) => header.toLowerCase());
  return (
    normalized.includes("name") &&
    normalized.includes("dob") &&
    normalized.includes("contact_phone")
  );
}
