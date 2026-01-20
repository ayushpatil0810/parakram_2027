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
}

export const sports: Sport[] = [
    {
        name: "Cricket",
        slug: "cricket",
        teamSize: 11,
        icon: "🏏",
        isTeamSport: true,
    },
    {
        name: "Football",
        slug: "football",
        teamSize: 11,
        icon: "⚽",
        isTeamSport: true,
    },
    {
        name: "Kabaddi",
        slug: "kabaddi",
        teamSize: 7,
        icon: "🤼",
        isTeamSport: true,
    },
    {
        name: "Badminton",
        slug: "badminton",
        teamSize: 2,
        icon: "🏸",
        isTeamSport: false, // Doubles available but primarily individual
    },
    {
        name: "Table Tennis",
        slug: "table-tennis",
        teamSize: 2,
        icon: "🏓",
        isTeamSport: false, // Doubles available but primarily individual
    },
    {
        name: "Chess",
        slug: "chess",
        teamSize: 1,
        icon: "♟️",
        isTeamSport: false,
    },
    {
        name: "Volleyball",
        slug: "volleyball",
        teamSize: 6,
        icon: "🏐",
        isTeamSport: true,
    },
    {
        name: "Basketball",
        slug: "basketball",
        teamSize: 5,
        icon: "🏀",
        isTeamSport: true,
    },
];

export function getSportBySlug(slug: string): Sport | undefined {
    return sports.find((sport) => sport.slug === slug);
}

/**
 * Generate a unique Participant ID
 * Format: PAR-XXXXXX (6 alphanumeric characters)
 */
export function generateParticipantId(): string {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // Removed confusing chars (0,O,1,I)
    let id = "";
    for (let i = 0; i < 6; i++) {
        id += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return `PAR-${id}`;
}

/**
 * Generate a unique Team ID
 * Format: TEAM-XXXXXX (6 alphanumeric characters)
 */
export function generateTeamId(): string {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let id = "";
    for (let i = 0; i < 6; i++) {
        id += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return `TEAM-${id}`;
}
