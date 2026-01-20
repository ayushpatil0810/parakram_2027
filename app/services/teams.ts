/**
 * Teams Service (Appwrite)
 * ========================
 * Handles team creation and management using Appwrite database.
 */

import { databases, DATABASE_ID, COLLECTIONS } from "@/lib/appwrite";
import { ID, Query, AppwriteException } from "appwrite";
import { generateTeamId } from "@/app/data/sports";
import type { TeamDocument, CreateTeamData, TeamPlayerData } from "@/lib/types";

// Re-export types
export type { TeamDocument, TeamPlayerData };

// Types for service input
export interface TeamData {
    teamName: string;
    department: string;
    sport: string;
    captainId: string;
    players: TeamPlayerData[];
}

/**
 * Create a new team
 * @returns The generated team ID
 */
export async function createTeam(data: TeamData): Promise<string> {
    const teamId = generateTeamId();

    // Check if Appwrite is configured
    if (!DATABASE_ID || !COLLECTIONS.TEAMS) {
        console.warn("[TeamService] Appwrite not configured, using mock mode");
        console.log("[TeamService] Created team (mock):", teamId);
        return teamId;
    }

    try {
        const documentData: CreateTeamData = {
            teamId,
            teamName: data.teamName,
            department: data.department,
            sport: data.sport,
            captainId: data.captainId,
            players: JSON.stringify(data.players), // Store as JSON string
        };

        await databases.createDocument(
            DATABASE_ID,
            COLLECTIONS.TEAMS,
            ID.unique(),
            documentData
        );

        console.log("[TeamService] Created team:", teamId);
        return teamId;
    } catch (err) {
        const error = err as AppwriteException;
        console.error("[TeamService] Team creation failed:", error.message);
        throw new Error(`Team creation failed: ${error.message}`);
    }
}

/**
 * Get team by team ID (TEAM-XXXXXX)
 */
export async function getTeamById(id: string): Promise<TeamDocument | null> {
    if (!DATABASE_ID || !COLLECTIONS.TEAMS) {
        return null;
    }

    try {
        const result = await databases.listDocuments(
            DATABASE_ID,
            COLLECTIONS.TEAMS,
            [Query.equal("teamId", id)]
        );

        if (result.documents.length === 0) return null;
        return result.documents[0] as unknown as TeamDocument;
    } catch {
        return null;
    }
}

/**
 * Get teams by captain's participant ID
 */
export async function getTeamsByCaptain(captainId: string): Promise<TeamDocument[]> {
    if (!DATABASE_ID || !COLLECTIONS.TEAMS) {
        return [];
    }

    try {
        const result = await databases.listDocuments(
            DATABASE_ID,
            COLLECTIONS.TEAMS,
            [Query.equal("captainId", captainId)]
        );

        return result.documents as unknown as TeamDocument[];
    } catch {
        return [];
    }
}

/**
 * Get all teams (admin use)
 */
export async function getAllTeams(): Promise<TeamDocument[]> {
    if (!DATABASE_ID || !COLLECTIONS.TEAMS) {
        return [];
    }

    try {
        const result = await databases.listDocuments(
            DATABASE_ID,
            COLLECTIONS.TEAMS,
            [Query.orderDesc("$createdAt"), Query.limit(100)]
        );

        return result.documents as unknown as TeamDocument[];
    } catch {
        return [];
    }
}

/**
 * Parse players JSON from team document
 */
export function parseTeamPlayers(team: TeamDocument): TeamPlayerData[] {
    try {
        return JSON.parse(team.players);
    } catch {
        return [];
    }
}
