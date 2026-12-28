export interface Sport {
  name: string;
  slug: string;
  eligibility: "Boys & Girls" | "Boys only" | "Girls only";
}

export const sports: Sport[] = [
  { name: "Cricket", slug: "cricket", eligibility: "Boys & Girls" },
  { name: "Football", slug: "football", eligibility: "Boys only" },
  { name: "Kabaddi", slug: "kabaddi", eligibility: "Boys only" },
  { name: "Basketball", slug: "basketball", eligibility: "Boys & Girls" },
  { name: "Volleyball", slug: "volleyball", eligibility: "Boys only" },
  { name: "Throwball", slug: "throwball", eligibility: "Girls only" },
  { name: "Tug of War", slug: "tug-of-war", eligibility: "Boys & Girls" },
  { name: "Badminton", slug: "badminton", eligibility: "Boys & Girls" },
  { name: "Carrom", slug: "carrom", eligibility: "Boys & Girls" },
  { name: "Chess", slug: "chess", eligibility: "Boys & Girls" },
  { name: "Table Tennis", slug: "table-tennis", eligibility: "Boys & Girls" },
];

export function getSportBySlug(slug: string): Sport | undefined {
    return sports.find((sport) => sport.slug === slug);
}

/**
 * Event Configuration
 * Centralized configuration for ID generation and validation
 */
export const EVENT_CONFIG = {
    identifier: "PKM",      // Parakram
    year: "26",             // 2026
    idChars: "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", // Excluding confusing chars (0,O,1,I)
} as const;

/**
 * Generate a unique Participant ID
 * Format: PKM26-XXXXX (event identifier + year + 5 alphanumeric characters)
 * 
 * Use cases:
 * - Admin lookup
 * - Jersey purchase validation
 * - Participant verification at event
 */
export function generateParticipantId(): string {
    const { identifier, year, idChars } = EVENT_CONFIG;
    let suffix = "";
    for (let i = 0; i < 5; i++) {
        suffix += idChars.charAt(Math.floor(Math.random() * idChars.length));
    }
    return `${identifier}${year}-${suffix}`;
}

/**
 * Generate a unique Team ID
 * Format: PKM26-T-XXXX (event identifier + year + T marker + 4 alphanumeric characters)
 * The "T" marker distinguishes team IDs from participant IDs
 */
export function generateTeamId(): string {
    const { identifier, year, idChars } = EVENT_CONFIG;
    let suffix = "";
    for (let i = 0; i < 4; i++) {
        suffix += idChars.charAt(Math.floor(Math.random() * idChars.length));
    }
    return `${identifier}${year}-T-${suffix}`;
}

/**
 * Parse a Participant ID into its components
 * Returns null if the ID format is invalid
 */
export function parseParticipantId(id: string): { event: string; year: string; suffix: string } | null {
    const match = id.match(/^([A-Z]{3})(\d{2})-([A-Z0-9]{5})$/);
    if (!match) return null;
    return {
        event: match[1],
        year: match[2],
        suffix: match[3],
    };
}

/**
 * Validate a Participant ID format
 * Returns true if the ID matches PKM26-XXXXX format
 */
export function validateParticipantId(id: string): boolean {
    const { identifier, year } = EVENT_CONFIG;
    const regex = new RegExp(`^${identifier}${year}-[A-Z0-9]{5}$`);
    return regex.test(id);
}

/**
 * Check if an ID is a Team ID (contains -T- marker)
 */
export function isTeamId(id: string): boolean {
    return id.includes("-T-");
}
