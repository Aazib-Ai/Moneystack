import { useUser } from "@clerk/clerk-expo";
import { useMutation } from "convex/react";
import { api } from "../convex/_generated/api";

export function useUserSync() {
    const { user, isLoaded: isUserLoaded } = useUser();
    const upsertUser = useMutation(api.users.upsertUser);

    const syncUser = async () => {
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
            const result = await upsertUser({
                clerkId: user.id,
                email: user.emailAddresses[0].emailAddress,
                name: user.firstName || user.fullName || undefined,
                imageUrl: user.imageUrl || undefined,
            });
            console.log("syncUser: Successfully synced user to Convex, result:", result);
        } catch (error) {
            console.error("syncUser: Failed to sync user to Convex:", error);
            // Log more details about the error
            if (error instanceof Error) {
                console.error("syncUser: Error message:", error.message);
                console.error("syncUser: Error stack:", error.stack);
            }
        }
    };

    return { syncUser };
}
