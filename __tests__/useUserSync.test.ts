import { renderHook, act } from "@testing-library/react-native";

import { useUserSync } from "@/hooks/useUserSync";

const mockUpsertUser = jest.fn().mockResolvedValue({});

let mockCurrentUser: any = {
    id: "user-1",
    emailAddresses: [{ emailAddress: "user1@example.com" }],
    firstName: "Test",
    fullName: "Test User",
    imageUrl: "https://example.com/avatar.png",
};

jest.mock("@clerk/clerk-expo", () => ({
    useUser: () => ({
        user: mockCurrentUser,
        isLoaded: true,
    }),
}));

jest.mock("convex/react", () => ({
    useMutation: () => mockUpsertUser,
}));

describe("useUserSync – SYNC-05/06 user sync lifecycle", () => {
    beforeEach(() => {
        jest.clearAllMocks();
        mockCurrentUser = {
            id: "user-1",
            emailAddresses: [{ emailAddress: "user1@example.com" }],
            firstName: "Test",
            fullName: "Test User",
            imageUrl: "https://example.com/avatar.png",
        };
    });

    it("SYNC-05: syncUser syncs once per user and dedupes subsequent calls", async () => {
        const { result } = renderHook(() => useUserSync());

        await act(async () => {
            await result.current.syncUser();
        });

        expect(mockUpsertUser).toHaveBeenCalledTimes(1);
        expect(mockUpsertUser).toHaveBeenCalledWith({
            clerkId: "user-1",
            email: "user1@example.com",
            name: "Test",
            imageUrl: "https://example.com/avatar.png",
        });

        await act(async () => {
            await result.current.syncUser();
        });

        expect(mockUpsertUser).toHaveBeenCalledTimes(1);
    });

    it("SYNC-05/06: resetSync allows re-syncing (e.g., after logout/login)", async () => {
        const { result, rerender } = renderHook(() => useUserSync());

        await act(async () => {
            await result.current.syncUser();
        });

        expect(mockUpsertUser).toHaveBeenCalledTimes(1);

        await act(async () => {
            result.current.resetSync();
        });

        await act(async () => {
            await result.current.syncUser();
        });

        expect(mockUpsertUser).toHaveBeenCalledTimes(2);

        mockCurrentUser = {
            id: "user-2",
            emailAddresses: [{ emailAddress: "user2@example.com" }],
            firstName: "Second",
            fullName: "Second User",
            imageUrl: "https://example.com/avatar2.png",
        };

        rerender();

        await act(async () => {
            await result.current.syncUser(true);
        });

        expect(mockUpsertUser).toHaveBeenCalledTimes(3);
        expect(mockUpsertUser).toHaveBeenLastCalledWith({
            clerkId: "user-2",
            email: "user2@example.com",
            name: "Second",
            imageUrl: "https://example.com/avatar2.png",
        });
    });

    it("SYNC-05: safely no-ops when there is no user", async () => {
        mockCurrentUser = null;

        const { result } = renderHook(() => useUserSync());

        await act(async () => {
            await result.current.syncUser();
        });

        expect(mockUpsertUser).not.toHaveBeenCalled();
    });
});
