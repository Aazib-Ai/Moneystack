import { useUser } from "@clerk/clerk-expo";
import { useMutation } from "convex/react";
import { useCallback, useRef } from "react";
import { api } from "../convex/_generated/api";

export function useUserSync() {
    const { user, isLoaded: isUserLoaded } = useUser();
    const upsertUser = useMutation(api.users.upsertUser);
    // Track if we've already synced this user to prevent repeated syncs
    const hasSyncedRef = useRef<string | null>(null);
    const isSyncingRef = useRef(false);

    const syncUser = useCallback(async (force = false) => {
        // Skip if already syncing (prevents concurrent calls)
        if (isSyncingRef.current) {
            console.log("syncUser: Already syncing, skipping");
            return;
        }

        // Skip if we've already synced this user (unless forced)
        if (!force && user?.id && hasSyncedRef.current === user.id) {
            console.log("syncUser: User already synced, skipping", user.id);
            return;
        }

        console.log("syncUser called - isUserLoaded:", isUserLoaded, "user:", user?.id);

        if (!user) {
            console.log("syncUser: No user available, skipping sync");
            return;
        }

        console.log("syncUser: Attempting to sync user:", {
            clerkId: user.id,
            email: user.emailAddresses[0]?.emailAddress,
            name: user.firstName || user.fullName,
            imageUrl: user.imageUrl?.substring(0, 50),
        });

        try {
            isSyncingRef.current = true;
            const result = await upsertUser({
                clerkId: user.id,
                email: user.emailAddresses[0].emailAddress,
                name: user.firstName || user.fullName || undefined,
                imageUrl: user.imageUrl || undefined,
            });
            console.log("syncUser: Successfully synced user to Convex, result:", result);
            // Mark this user as synced
            hasSyncedRef.current = user.id;
        } catch (error) {
            console.error("syncUser: Failed to sync user to Convex:", error);
            // Log more details about the error
            if (error instanceof Error) {
                console.error("syncUser: Error message:", error.message);
                console.error("syncUser: Error stack:", error.stack);
            }
        } finally {
            isSyncingRef.current = false;
        }
    }, [user, isUserLoaded, upsertUser]);

    // Reset sync state when user changes (e.g., logout/login)
    const resetSync = useCallback(() => {
        hasSyncedRef.current = null;
        console.log("useUserSync: Sync state reset");
    }, []);

    return { syncUser, resetSync };
}
