/**
 * Appwrite Client Configuration
 * =============================
 * Centralized Appwrite SDK setup for Parakram 2026.
 * 
 * Environment Variables Required:
 * - NEXT_PUBLIC_APPWRITE_ENDPOINT: Appwrite API endpoint
 * - NEXT_PUBLIC_APPWRITE_PROJECT_ID: Your Appwrite project ID
 */

import { Client, Account, Databases, Storage } from "appwrite";

// Validate environment variables
const endpoint = process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT;
const projectId = process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID;

if (!endpoint || !projectId) {
    console.warn(
        "[Appwrite] Missing environment variables. " +
        "Set NEXT_PUBLIC_APPWRITE_ENDPOINT and NEXT_PUBLIC_APPWRITE_PROJECT_ID in .env.local"
    );
}

// Initialize Appwrite Client
const client = new Client();

if (endpoint && projectId) {
    client
        .setEndpoint(endpoint)
        .setProject(projectId);
}

// Export configured services
export const account = new Account(client);
export const databases = new Databases(client);
export const storage = new Storage(client);

// Export client for advanced usage
export { client };

// Database and Collection IDs (to be configured after Phase 3)
export const DATABASE_ID = process.env.NEXT_PUBLIC_APPWRITE_DATABASE_ID || "";

export const COLLECTIONS = {
    PARTICIPANTS: process.env.NEXT_PUBLIC_COLLECTION_PARTICIPANTS || "",
    TEAMS: process.env.NEXT_PUBLIC_COLLECTION_TEAMS || "",
    JERSEY_ORDERS: process.env.NEXT_PUBLIC_COLLECTION_JERSEY_ORDERS || "",
} as const;

export const BUCKETS = {
    PAYMENT_SCREENSHOTS: process.env.NEXT_PUBLIC_BUCKET_SCREENSHOTS || "",
} as const;
