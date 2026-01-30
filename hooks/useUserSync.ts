import { useUser } from "@clerk/clerk-expo";
import { useMutation } from "convex/react";
import { api } from "../convex/_generated/api";

export function useUserSync() {
    const { user } = useUser();
    const upsertUser = useMutation(api.users.upsertUser);

    const syncUser = async () => {
        if (!user) return;

        try {
            await upsertUser({
                clerkId: user.id,
                email: user.emailAddresses[0].emailAddress,
                name: user.firstName || user.fullName || undefined,
                imageUrl: user.imageUrl || undefined,
            });
        } catch (error) {
            console.error("Failed to sync user to Convex:", error);
        }
    };

    return { syncUser };
}
