/**
 * Admin Authentication Service
 * ============================
 * Handles admin login, logout, and session management.
 */

import { account } from "@/lib/appwrite";
import { ID, AppwriteException } from "appwrite";

export interface AdminUser {
    id: string;
    email: string;
    name: string;
}

export interface AuthError {
    message: string;
    code?: number;
}

/**
 * Login admin user with email and password
 */
export async function loginAdmin(
    email: string,
    password: string
): Promise<{ user: AdminUser | null; error: AuthError | null }> {
    try {
        // Create session
        await account.createEmailPasswordSession(email, password);

        // Get user details
        const user = await account.get();

        return {
            user: {
                id: user.$id,
                email: user.email,
                name: user.name || email,
            },
            error: null,
        };
    } catch (err) {
        const error = err as AppwriteException;
        return {
            user: null,
            error: {
                message: error.message || "Login failed",
                code: error.code,
            },
        };
    }
}

/**
 * Logout current admin user
 */
export async function logoutAdmin(): Promise<boolean> {
    try {
        await account.deleteSession("current");
        return true;
    } catch {
        return false;
    }
}

/**
 * Get current logged-in admin user
 */
export async function getCurrentAdmin(): Promise<AdminUser | null> {
    try {
        const user = await account.get();
        return {
            id: user.$id,
            email: user.email,
            name: user.name || user.email,
        };
    } catch {
        return null;
    }
}

/**
 * Check if user is authenticated
 */
export async function isAuthenticated(): Promise<boolean> {
    const user = await getCurrentAdmin();
    return user !== null;
}

/**
 * Register new admin (for initial setup only)
 * In production, disable this after creating admin accounts
 */
export async function registerAdmin(
    email: string,
    password: string,
    name: string
): Promise<{ user: AdminUser | null; error: AuthError | null }> {
    try {
        // Create user
        const user = await account.create(ID.unique(), email, password, name);

        // Auto login after registration
        await account.createEmailPasswordSession(email, password);

        return {
            user: {
                id: user.$id,
                email: user.email,
                name: user.name || email,
            },
            error: null,
        };
    } catch (err) {
        const error = err as AppwriteException;
        return {
            user: null,
            error: {
                message: error.message || "Registration failed",
                code: error.code,
            },
        };
    }
}
