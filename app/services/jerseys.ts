/**
 * Jersey Orders Service (Appwrite)
 * =================================
 * Handles jersey purchase orders with payment screenshot storage.
 */

import { databases, storage, DATABASE_ID, COLLECTIONS, BUCKETS } from "@/lib/appwrite";
import { ID, Query, AppwriteException } from "appwrite";
import type { JerseyOrderDocument, CreateJerseyOrderData, JerseySize, OrderStatus } from "@/lib/types";

// Re-export types
export type { JerseyOrderDocument, JerseySize, OrderStatus };

// Types for service input
export interface JerseyOrderData {
    participantId: string;
    fullName: string;
    jerseyName: string;
    jerseyNumber: string;
    email: string;
    phone: string;
    department: string;
    team: string;
    size: JerseySize;
}

/**
 * Generate order ID
 */
function generateOrderId(): string {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let suffix = "";
    for (let i = 0; i < 6; i++) {
        suffix += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return `ORD-${suffix}`;
}

/**
 * Upload payment screenshot to storage
 * @returns File ID
 */
async function uploadScreenshot(file: File): Promise<string> {
    if (!BUCKETS.PAYMENT_SCREENSHOTS) {
        console.warn("[JerseyService] Storage not configured");
        return "mock-screenshot-id";
    }

    try {
        const result = await storage.createFile(
            BUCKETS.PAYMENT_SCREENSHOTS,
            ID.unique(),
            file
        );
        return result.$id;
    } catch (err) {
        const error = err as AppwriteException;
        throw new Error(`Screenshot upload failed: ${error.message}`);
    }
}

/**
 * Submit a jersey order
 * @param data Order form data
 * @param screenshot Payment screenshot file
 * @returns The generated order ID
 */
export async function submitJerseyOrder(
    data: JerseyOrderData,
    screenshot: File
): Promise<string> {
    const orderId = generateOrderId();

    // Check if Appwrite is configured
    if (!DATABASE_ID || !COLLECTIONS.JERSEY_ORDERS) {
        console.warn("[JerseyService] Appwrite not configured, using mock mode");
        console.log("[JerseyService] Order submitted (mock):", orderId);
        return orderId;
    }

    try {
        // Upload screenshot first
        const screenshotId = await uploadScreenshot(screenshot);

        const documentData: CreateJerseyOrderData = {
            orderId,
            participantId: data.participantId.toUpperCase(),
            fullName: data.fullName,
            jerseyName: data.jerseyName.toUpperCase(),
            jerseyNumber: data.jerseyNumber,
            email: data.email,
            phone: data.phone,
            department: data.department,
            team: data.team,
            size: data.size,
            screenshotId,
            status: "pending",
        };

        await databases.createDocument(
            DATABASE_ID,
            COLLECTIONS.JERSEY_ORDERS,
            ID.unique(),
            documentData
        );

        console.log("[JerseyService] Order submitted:", orderId);
        return orderId;
    } catch (err) {
        const error = err as AppwriteException;
        console.error("[JerseyService] Order submission failed:", error.message);
        throw new Error(`Order submission failed: ${error.message}`);
    }
}

/**
 * Get order by order ID
 */
export async function getOrderById(id: string): Promise<JerseyOrderDocument | null> {
    if (!DATABASE_ID || !COLLECTIONS.JERSEY_ORDERS) {
        return null;
    }

    try {
        const result = await databases.listDocuments(
            DATABASE_ID,
            COLLECTIONS.JERSEY_ORDERS,
            [Query.equal("orderId", id)]
        );

        if (result.documents.length === 0) return null;
        return result.documents[0] as unknown as JerseyOrderDocument;
    } catch {
        return null;
    }
}

/**
 * Get orders by participant ID
 */
export async function getOrdersByParticipant(participantId: string): Promise<JerseyOrderDocument[]> {
    if (!DATABASE_ID || !COLLECTIONS.JERSEY_ORDERS) {
        return [];
    }

    try {
        const result = await databases.listDocuments(
            DATABASE_ID,
            COLLECTIONS.JERSEY_ORDERS,
            [Query.equal("participantId", participantId.toUpperCase())]
        );

        return result.documents as unknown as JerseyOrderDocument[];
    } catch {
        return [];
    }
}

/**
 * Get all orders (admin use)
 */
export async function getAllOrders(): Promise<JerseyOrderDocument[]> {
    if (!DATABASE_ID || !COLLECTIONS.JERSEY_ORDERS) {
        return [];
    }

    try {
        const result = await databases.listDocuments(
            DATABASE_ID,
            COLLECTIONS.JERSEY_ORDERS,
            [Query.orderDesc("$createdAt"), Query.limit(100)]
        );

        return result.documents as unknown as JerseyOrderDocument[];
    } catch {
        return [];
    }
}

/**
 * Update order status (admin use)
 */
export async function updateOrderStatus(
    orderId: string,
    status: OrderStatus
): Promise<boolean> {
    if (!DATABASE_ID || !COLLECTIONS.JERSEY_ORDERS) {
        return false;
    }

    try {
        const result = await databases.listDocuments(
            DATABASE_ID,
            COLLECTIONS.JERSEY_ORDERS,
            [Query.equal("orderId", orderId)]
        );

        if (result.documents.length === 0) return false;

        const updateData: Partial<JerseyOrderDocument> = { status };
        if (status === "verified") {
            updateData.verifiedAt = new Date().toISOString();
        }

        await databases.updateDocument(
            DATABASE_ID,
            COLLECTIONS.JERSEY_ORDERS,
            result.documents[0].$id,
            updateData
        );

        return true;
    } catch {
        return false;
    }
}

/**
 * Get screenshot URL for viewing (admin use)
 */
export function getScreenshotUrl(screenshotId: string): string {
    if (!BUCKETS.PAYMENT_SCREENSHOTS || screenshotId === "mock-screenshot-id") {
        return "";
    }

    return storage.getFileView(BUCKETS.PAYMENT_SCREENSHOTS, screenshotId).href;
}
