/**
 * Participants Data
 * Mock data for registered participants and teams
 */

import { departments } from "./departments";

export interface RegisteredParticipant {
    id: string;              // PAR-XXXXXX
    name: string;
    email: string;
    gender: "Male" | "Female" | "Other";
    sport: string;           // Sport slug
    role: "Captain" | "Player";
    department: string;      // Department slug
    teamId?: string;         // If part of a team
}

export interface RegisteredTeam {
    id: string;              // TEAM-XXXXXX
    name: string;
    sport: string;           // Sport slug
    department: string;      // Department slug
    captainId: string;       // PAR-XXXXXX
    playerIds: string[];     // Array of PAR-XXXXXX IDs (includes captain)
}

// Mock registered participants
export const registeredParticipants: RegisteredParticipant[] = [
    // Cricket Team - Computer Science
    { id: "PAR-A1B2C3", name: "Rahul Sharma", email: "rahul@college.edu", gender: "Male", sport: "cricket", role: "Captain", department: "computer-science", teamId: "TEAM-CS01CR" },
    { id: "PAR-D4E5F6", name: "Amit Kumar", email: "amit@college.edu", gender: "Male", sport: "cricket", role: "Player", department: "computer-science", teamId: "TEAM-CS01CR" },
    { id: "PAR-G7H8I9", name: "Vikram Singh", email: "vikram@college.edu", gender: "Male", sport: "cricket", role: "Player", department: "computer-science", teamId: "TEAM-CS01CR" },
    { id: "PAR-J1K2L3", name: "Priya Patel", email: "priya@college.edu", gender: "Female", sport: "cricket", role: "Player", department: "computer-science", teamId: "TEAM-CS01CR" },
    { id: "PAR-M4N5O6", name: "Suresh Reddy", email: "suresh@college.edu", gender: "Male", sport: "cricket", role: "Player", department: "computer-science", teamId: "TEAM-CS01CR" },

    // Cricket Team - Mechanical Engineering
    { id: "PAR-P7Q8R9", name: "Arjun Mehta", email: "arjun@college.edu", gender: "Male", sport: "cricket", role: "Captain", department: "mechanical-engineering", teamId: "TEAM-ME01CR" },
    { id: "PAR-S1T2U3", name: "Karan Verma", email: "karan@college.edu", gender: "Male", sport: "cricket", role: "Player", department: "mechanical-engineering", teamId: "TEAM-ME01CR" },
    { id: "PAR-V4W5X6", name: "Deepak Joshi", email: "deepak@college.edu", gender: "Male", sport: "cricket", role: "Player", department: "mechanical-engineering", teamId: "TEAM-ME01CR" },
    { id: "PAR-Y7Z8A1", name: "Ravi Gupta", email: "ravi@college.edu", gender: "Male", sport: "cricket", role: "Player", department: "mechanical-engineering", teamId: "TEAM-ME01CR" },

    // Football Team - Electronics
    { id: "PAR-B2C3D4", name: "Sanjay Nair", email: "sanjay@college.edu", gender: "Male", sport: "football", role: "Captain", department: "electronics-engineering", teamId: "TEAM-EE01FB" },
    { id: "PAR-E5F6G7", name: "Rohit Das", email: "rohit@college.edu", gender: "Male", sport: "football", role: "Player", department: "electronics-engineering", teamId: "TEAM-EE01FB" },
    { id: "PAR-H8I9J1", name: "Neha Sharma", email: "neha@college.edu", gender: "Female", sport: "football", role: "Player", department: "electronics-engineering", teamId: "TEAM-EE01FB" },

    // Football Team - Civil Engineering
    { id: "PAR-K2L3M4", name: "Anil Yadav", email: "anil@college.edu", gender: "Male", sport: "football", role: "Captain", department: "civil-engineering", teamId: "TEAM-CE01FB" },
    { id: "PAR-N5O6P7", name: "Pooja Deshmukh", email: "pooja@college.edu", gender: "Female", sport: "football", role: "Player", department: "civil-engineering", teamId: "TEAM-CE01FB" },

    // Chess - Individual Participants
    { id: "PAR-Q8R9S1", name: "Anand Krishnamurthy", email: "anand@college.edu", gender: "Male", sport: "chess", role: "Player", department: "computer-science" },
    { id: "PAR-T2U3V4", name: "Meera Iyer", email: "meera@college.edu", gender: "Female", sport: "chess", role: "Player", department: "electronics-engineering" },
    { id: "PAR-W5X6Y7", name: "Rajesh Pillai", email: "rajesh@college.edu", gender: "Male", sport: "chess", role: "Player", department: "mechanical-engineering" },
    { id: "PAR-Z8A1B2", name: "Sneha Kulkarni", email: "sneha@college.edu", gender: "Female", sport: "chess", role: "Player", department: "civil-engineering" },
    { id: "PAR-C3D4E5", name: "Harsh Tiwari", email: "harsh@college.edu", gender: "Male", sport: "chess", role: "Player", department: "computer-science" },

    // Badminton - Individual Participants
    { id: "PAR-F6G7H8", name: "Aditya Rao", email: "aditya@college.edu", gender: "Male", sport: "badminton", role: "Player", department: "computer-science" },
    { id: "PAR-I9J1K2", name: "Kavya Menon", email: "kavya@college.edu", gender: "Female", sport: "badminton", role: "Player", department: "electronics-engineering" },
    { id: "PAR-L3M4N5", name: "Siddharth Jain", email: "sid@college.edu", gender: "Male", sport: "badminton", role: "Player", department: "mechanical-engineering" },

    // Table Tennis - Individual Participants
    { id: "PAR-O6P7Q8", name: "Ayesha Khan", email: "ayesha@college.edu", gender: "Female", sport: "table-tennis", role: "Player", department: "civil-engineering" },
    { id: "PAR-R9S1T2", name: "Vivek Sinha", email: "vivek@college.edu", gender: "Male", sport: "table-tennis", role: "Player", department: "computer-science" },

    // Volleyball Team
    { id: "PAR-U3V4W5", name: "Gaurav Pandey", email: "gaurav@college.edu", gender: "Male", sport: "volleyball", role: "Captain", department: "computer-science", teamId: "TEAM-CS01VB" },
    { id: "PAR-X6Y7Z8", name: "Divya Sharma", email: "divya@college.edu", gender: "Female", sport: "volleyball", role: "Player", department: "computer-science", teamId: "TEAM-CS01VB" },

    // Basketball Team
    { id: "PAR-A9B1C2", name: "Nikhil Patil", email: "nikhil@college.edu", gender: "Male", sport: "basketball", role: "Captain", department: "electronics-engineering", teamId: "TEAM-EE01BB" },
    { id: "PAR-D3E4F5", name: "Shruti Nair", email: "shruti@college.edu", gender: "Female", sport: "basketball", role: "Player", department: "electronics-engineering", teamId: "TEAM-EE01BB" },

    // Kabaddi Team
    { id: "PAR-G6H7I8", name: "Prakash Rathore", email: "prakash@college.edu", gender: "Male", sport: "kabaddi", role: "Captain", department: "mechanical-engineering", teamId: "TEAM-ME01KB" },
    { id: "PAR-J9K1L2", name: "Rani Gupta", email: "rani@college.edu", gender: "Female", sport: "kabaddi", role: "Player", department: "mechanical-engineering", teamId: "TEAM-ME01KB" },
];

// Mock registered teams
export const registeredTeams: RegisteredTeam[] = [
    {
        id: "TEAM-CS01CR",
        name: "Code Crushers",
        sport: "cricket",
        department: "computer-science",
        captainId: "PAR-A1B2C3",
        playerIds: ["PAR-A1B2C3", "PAR-D4E5F6", "PAR-G7H8I9", "PAR-J1K2L3", "PAR-M4N5O6"],
    },
    {
        id: "TEAM-ME01CR",
        name: "Mech Warriors",
        sport: "cricket",
        department: "mechanical-engineering",
        captainId: "PAR-P7Q8R9",
        playerIds: ["PAR-P7Q8R9", "PAR-S1T2U3", "PAR-V4W5X6", "PAR-Y7Z8A1"],
    },
    {
        id: "TEAM-EE01FB",
        name: "Electric Strikers",
        sport: "football",
        department: "electronics-engineering",
        captainId: "PAR-B2C3D4",
        playerIds: ["PAR-B2C3D4", "PAR-E5F6G7", "PAR-H8I9J1"],
    },
    {
        id: "TEAM-CE01FB",
        name: "Civil United",
        sport: "football",
        department: "civil-engineering",
        captainId: "PAR-K2L3M4",
        playerIds: ["PAR-K2L3M4", "PAR-N5O6P7"],
    },
    {
        id: "TEAM-CS01VB",
        name: "Byte Spikers",
        sport: "volleyball",
        department: "computer-science",
        captainId: "PAR-U3V4W5",
        playerIds: ["PAR-U3V4W5", "PAR-X6Y7Z8"],
    },
    {
        id: "TEAM-EE01BB",
        name: "Circuit Dribblers",
        sport: "basketball",
        department: "electronics-engineering",
        captainId: "PAR-A9B1C2",
        playerIds: ["PAR-A9B1C2", "PAR-D3E4F5"],
    },
    {
        id: "TEAM-ME01KB",
        name: "Gear Raiders",
        sport: "kabaddi",
        department: "mechanical-engineering",
        captainId: "PAR-G6H7I8",
        playerIds: ["PAR-G6H7I8", "PAR-J9K1L2"],
    },
];

// Helper functions
export function getParticipantsBySport(sportSlug: string): RegisteredParticipant[] {
    return registeredParticipants.filter(p => p.sport === sportSlug);
}

export function getTeamsBySport(sportSlug: string): RegisteredTeam[] {
    return registeredTeams.filter(t => t.sport === sportSlug);
}

export function getParticipantById(id: string): RegisteredParticipant | undefined {
    return registeredParticipants.find(p => p.id === id);
}

export function getTeamById(id: string): RegisteredTeam | undefined {
    return registeredTeams.find(t => t.id === id);
}

export function getTeamWithPlayers(teamId: string): { team: RegisteredTeam; players: RegisteredParticipant[]; captain: RegisteredParticipant | undefined } | undefined {
    const team = getTeamById(teamId);
    if (!team) return undefined;

    const players = team.playerIds.map(id => getParticipantById(id)).filter((p): p is RegisteredParticipant => p !== undefined);
    const captain = getParticipantById(team.captainId);

    return { team, players, captain };
}

export function getDepartmentName(slug: string): string {
    const dept = departments.find(d => d.slug === slug);
    return dept?.shortName || slug;
}
