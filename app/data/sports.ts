/**
 * Sports Data
 * Configuration for all available sports in Parakram
 */

export interface Sport {
    name: string;
    slug: string;
    teamSize: number;
    icon: string; // Emoji for simplicity
    isTeamSport: boolean; // true for team sports, false for individual
    roles: string[]; // Sport-specific player roles
}

export const sports: Sport[] = [
    {
        name: "Cricket",
        slug: "cricket",
        teamSize: 11,
        icon: "🏏",
        isTeamSport: true,
        roles: ["Batsman", "Bowler", "All-rounder", "Wicketkeeper"],
    },
    {
        name: "Football",
        slug: "football",
        teamSize: 11,
        icon: "⚽",
        isTeamSport: true,
        roles: ["Goalkeeper", "Defender", "Midfielder", "Forward"],
    },
    {
        name: "Kabaddi",
        slug: "kabaddi",
        teamSize: 7,
        icon: "🤼",
        isTeamSport: true,
        roles: ["Raider", "Defender", "All-rounder"],
    },
    {
        name: "Badminton",
        slug: "badminton",
        teamSize: 2,
        icon: "🏸",
        isTeamSport: false,
        roles: ["Singles", "Doubles"],
    },
    {
        name: "Table Tennis",
        slug: "table-tennis",
        teamSize: 2,
        icon: "🏓",
        isTeamSport: false,
        roles: ["Singles", "Doubles"],
    },
    {
        name: "Chess",
        slug: "chess",
        teamSize: 1,
        icon: "♟️",
        isTeamSport: false,
        roles: ["Player"],
    },
    {
        name: "Volleyball",
        slug: "volleyball",
        teamSize: 6,
        icon: "🏐",
        isTeamSport: true,
        roles: ["Setter", "Spiker", "Libero", "Blocker"],
    },
    {
        name: "Basketball",
        slug: "basketball",
        teamSize: 5,
        icon: "🏀",
        isTeamSport: true,
        roles: ["Point Guard", "Shooting Guard", "Center", "Forward"],
    },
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
