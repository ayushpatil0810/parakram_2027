/**
 * Database Types
 * ==============
 * TypeScript interfaces for Appwrite collections.
 * These mirror the database schema defined in Phase 3.
 */

// ============================================
// PARTICIPANTS COLLECTION
// ============================================

export type Gender = "male" | "female" | "other";
export type ParticipantRole = "player" | "captain";
export type YearOfStudy = "2nd" | "3rd" | "4th" | "";

export interface ParticipantDocument {
    $id: string;
    $createdAt: string;
    $updatedAt: string;
    participantId: string;      // PKM26-XXXXX
    fullName: string;
    email: string;
    phone: string;
    gender: Gender;
    department: string;         // Department slug
    yearOfStudy: YearOfStudy;
    sport: string;              // Sport slug
    role: ParticipantRole;
    teamId?: string;            // TEAM-XXXXXX if captain
}

// ============================================
// TEAMS COLLECTION
// ============================================

export interface TeamPlayerData {
    id: string;
    name: string;
    gender: Gender | "";
    role: string;               // Sport-specific role
}

export interface TeamDocument {
    $id: string;
    $createdAt: string;
    $updatedAt: string;
    teamId: string;             // TEAM-XXXXXX
    teamName: string;
    department: string;
    sport: string;
    captainId: string;          // Participant ID of captain
    players: string;            // JSON stringified array of TeamPlayerData
}

// ============================================
// JERSEY ORDERS COLLECTION
// ============================================

export type JerseySize = "XS" | "S" | "M" | "L" | "XL" | "XXL";
export type OrderStatus = "pending" | "verified" | "processing" | "shipped" | "delivered";

export interface JerseyOrderDocument {
    $id: string;
    $createdAt: string;
    $updatedAt: string;
    orderId: string;            // ORD-XXXXXX
    participantId: string;      // Must exist in participants
    fullName: string;
    jerseyName: string;         // Name printed on jersey
    jerseyNumber: string;       // 1-99
    email: string;
    phone: string;
    department: string;
    team: string;
    size: JerseySize;
    screenshotId: string;       // Storage file ID
    status: OrderStatus;
    verifiedAt?: string;
}

// ============================================
// HELPER TYPES FOR CREATE OPERATIONS
// ============================================

export type CreateParticipantData = Omit<ParticipantDocument, "$id" | "$createdAt" | "$updatedAt">;
export type CreateTeamData = Omit<TeamDocument, "$id" | "$createdAt" | "$updatedAt">;
export type CreateJerseyOrderData = Omit<JerseyOrderDocument, "$id" | "$createdAt" | "$updatedAt" | "verifiedAt">;
