/**
 * Participants Service (Appwrite)
 * ================================
 * Handles participant registration and lookup using Appwrite database.
 */

import { databases, DATABASE_ID, COLLECTIONS } from "@/lib/appwrite";
import { ID, Query, AppwriteException } from "appwrite";
import { generateParticipantId } from "@/app/data/sports";
import type { ParticipantDocument, CreateParticipantData } from "@/lib/types";

// Re-export types for convenience
export type { ParticipantDocument };

// Types for service input
export interface ParticipantData {
    fullName: string;
    email: string;
    phone: string;
    gender: "male" | "female" | "other";
    department: string;
    yearOfStudy: "2nd" | "3rd" | "4th" | "";
    sport: string;
    role: "player" | "captain";
}

/**
 * Register a new participant
 * @returns The generated participant ID
 */
export async function registerParticipant(data: ParticipantData): Promise<string> {
    const participantId = generateParticipantId();

    // Check if Appwrite is configured
    if (!DATABASE_ID || !COLLECTIONS.PARTICIPANTS) {
        console.warn("[ParticipantService] Appwrite not configured, using mock mode");
        console.log("[ParticipantService] Registered (mock):", participantId);
        return participantId;
    }

    try {
        const documentData: CreateParticipantData = {
            participantId,
            fullName: data.fullName,
            email: data.email,
            phone: data.phone,
            gender: data.gender,
            department: data.department,
            yearOfStudy: data.yearOfStudy,
            sport: data.sport,
            role: data.role,
        };

        await databases.createDocument(
            DATABASE_ID,
            COLLECTIONS.PARTICIPANTS,
            ID.unique(),
            documentData
        );

        console.log("[ParticipantService] Registered:", participantId);
        return participantId;
    } catch (err) {
        const error = err as AppwriteException;
        console.error("[ParticipantService] Registration failed:", error.message);
        throw new Error(`Registration failed: ${error.message}`);
    }
}

/**
 * Validate if a participant ID exists in database
 * @returns True if valid and exists, false otherwise
 */
export async function validateParticipantExists(id: string): Promise<boolean> {
    // First validate format
    const formatValid = /^PKM26-[A-Z0-9]{5}$/.test(id.toUpperCase());
    if (!formatValid) return false;

    // Check if Appwrite is configured
    if (!DATABASE_ID || !COLLECTIONS.PARTICIPANTS) {
        // In mock mode, accept any valid format
        return true;
    }

    try {
        const result = await databases.listDocuments(
            DATABASE_ID,
            COLLECTIONS.PARTICIPANTS,
            [Query.equal("participantId", id.toUpperCase())]
        );

        return result.documents.length > 0;
    } catch {
        return false;
    }
}

/**
 * Get participant by their participant ID (PKM26-XXXXX)
 * @returns Participant data or null if not found
 */
export async function getParticipantById(id: string): Promise<ParticipantDocument | null> {
    if (!DATABASE_ID || !COLLECTIONS.PARTICIPANTS) {
        return null;
    }

    try {
        const result = await databases.listDocuments(
            DATABASE_ID,
            COLLECTIONS.PARTICIPANTS,
            [Query.equal("participantId", id.toUpperCase())]
        );

        if (result.documents.length === 0) return null;
        return result.documents[0] as unknown as ParticipantDocument;
    } catch {
        return null;
    }
}

/**
 * Update participant with team ID (called when captain creates team)
 */
export async function updateParticipantTeam(
    participantId: string,
    teamId: string
): Promise<boolean> {
    if (!DATABASE_ID || !COLLECTIONS.PARTICIPANTS) {
        console.warn("[ParticipantService] Mock mode - team link simulated");
        return true;
    }

    try {
        // Find the document first
        const result = await databases.listDocuments(
            DATABASE_ID,
            COLLECTIONS.PARTICIPANTS,
            [Query.equal("participantId", participantId)]
        );

        if (result.documents.length === 0) return false;

        // Update the document
        await databases.updateDocument(
            DATABASE_ID,
            COLLECTIONS.PARTICIPANTS,
            result.documents[0].$id,
            { teamId }
        );

        return true;
    } catch {
        return false;
    }
}

/**
 * Get all participants (admin use)
 */
export async function getAllParticipants(): Promise<ParticipantDocument[]> {
    if (!DATABASE_ID || !COLLECTIONS.PARTICIPANTS) {
        return [];
    }

    try {
        const result = await databases.listDocuments(
            DATABASE_ID,
            COLLECTIONS.PARTICIPANTS,
            [Query.orderDesc("$createdAt"), Query.limit(100)]
        );

        return result.documents as unknown as ParticipantDocument[];
    } catch {
        return [];
    }
}

/**
 * Search participants by name or ID (admin use)
 */
export async function searchParticipants(query: string): Promise<ParticipantDocument[]> {
    if (!DATABASE_ID || !COLLECTIONS.PARTICIPANTS) {
        return [];
    }

    try {
        // Search by participant ID first
        if (query.toUpperCase().startsWith("PKM26-")) {
            const result = await databases.listDocuments(
                DATABASE_ID,
                COLLECTIONS.PARTICIPANTS,
                [Query.equal("participantId", query.toUpperCase())]
            );
            return result.documents as unknown as ParticipantDocument[];
        }

        // Otherwise search by name (contains)
        const result = await databases.listDocuments(
            DATABASE_ID,
            COLLECTIONS.PARTICIPANTS,
            [Query.search("fullName", query)]
        );

        return result.documents as unknown as ParticipantDocument[];
    } catch {
        return [];
    }
}
