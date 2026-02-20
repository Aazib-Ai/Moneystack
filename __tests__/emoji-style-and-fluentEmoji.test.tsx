import React from "react";
import { render, renderHook, waitFor, act } from "@testing-library/react-native";

import { EmojiStyleContext, useEmojiStyleState } from "@/hooks/useEmojiStyle";
import { FluentEmoji } from "@/components/ui/FluentEmoji";
import { getFluentEmojiUrl } from "@/utils/fluentEmoji";
import * as SecureStore from "expo-secure-store";

jest.mock("expo-secure-store", () => ({
    getItemAsync: jest.fn(() => Promise.resolve(null)),
    setItemAsync: jest.fn(() => Promise.resolve()),
}));

jest.mock("expo-image", () => {
    const ReactNative = require("react-native");
    return {
        Image: (props: any) => (
            <ReactNative.Image testID="fluent-emoji-image" {...props} />
        ),
    };
});

describe("useEmojiStyleState – persistence and defaults", () => {
    beforeEach(() => {
        (SecureStore.getItemAsync as jest.Mock).mockClear();
        (SecureStore.setItemAsync as jest.Mock).mockClear();
    });

    it("loads persisted emoji style and marks as loaded", async () => {
        (SecureStore.getItemAsync as jest.Mock).mockResolvedValueOnce("Flat");

        const { result } = renderHook(() => useEmojiStyleState());

        await waitFor(() => {
            expect(result.current.isLoaded).toBe(true);
        });

        expect(result.current.emojiStyle).toBe("Flat");
    });

    it("falls back to default 3D style when storage read fails", async () => {
        (SecureStore.getItemAsync as jest.Mock).mockRejectedValueOnce(
            new Error("storage failure")
        );

        const { result } = renderHook(() => useEmojiStyleState());

        await waitFor(() => {
            expect(result.current.isLoaded).toBe(true);
        });

        expect(result.current.emojiStyle).toBe("3D");
    });

    it("updates style and persists to SecureStore", async () => {
        (SecureStore.getItemAsync as jest.Mock).mockResolvedValueOnce(null);

        const { result } = renderHook(() => useEmojiStyleState());

        await waitFor(() => {
            expect(result.current.isLoaded).toBe(true);
        });

        act(() => {
            result.current.setEmojiStyle("Flat");
        });

        expect(result.current.emojiStyle).toBe("Flat");
        expect(SecureStore.setItemAsync).toHaveBeenCalledWith(
            "moneystack_emoji_style",
            "Flat"
        );
    });
});

describe("getFluentEmojiUrl – URL construction", () => {
    it("returns null for emojis not in the slug map", () => {
        expect(getFluentEmojiUrl("🦄")).toBeNull();
    });

    it("builds correct 3D and Flat URLs for mapped emojis", () => {
        const threeD = getFluentEmojiUrl("🍔", "3D");
        const flat = getFluentEmojiUrl("🍔", "Flat");

        expect(threeD).toBe(
            "https://cdn.jsdelivr.net/gh/microsoft/fluentui-emoji@latest/assets/Hamburger/3D/hamburger_3d.png"
        );
        expect(flat).toBe(
            "https://cdn.jsdelivr.net/gh/microsoft/fluentui-emoji@latest/assets/Hamburger/Flat/hamburger_flat.png"
        );
    });
});

describe("FluentEmoji – rendering and fallbacks", () => {
    it("renders native text when no Fluent emoji mapping exists", () => {
        const { getByText, queryByTestId } = render(
            <FluentEmoji emoji="🦄" size={24} />
        );

        expect(getByText("🦄")).toBeTruthy();
        expect(queryByTestId("fluent-emoji-image")).toBeNull();
    });

    it("uses global emoji style from context when prop style is not provided", () => {
        const contextValue = {
            emojiStyle: "Flat" as const,
            setEmojiStyle: jest.fn(),
            isLoaded: true,
        };

        const { getByTestId } = render(
            <EmojiStyleContext.Provider value={contextValue}>
                <FluentEmoji emoji="🍔" size={24} />
            </EmojiStyleContext.Provider>
        );

        const image = getByTestId("fluent-emoji-image");
        expect(image.props.source).toEqual({
            uri: "https://cdn.jsdelivr.net/gh/microsoft/fluentui-emoji@latest/assets/Hamburger/Flat/hamburger_flat.png",
        });
    });

    it("prefers prop emojiStyle over global context style", () => {
        const contextValue = {
            emojiStyle: "Flat" as const,
            setEmojiStyle: jest.fn(),
            isLoaded: true,
        };

        const emojiUtils = require("@/utils/fluentEmoji") as {
            getFluentEmojiUrl: jest.Mock;
        };

        const spy = jest.spyOn(emojiUtils, "getFluentEmojiUrl");

        render(
            <EmojiStyleContext.Provider value={contextValue}>
                <FluentEmoji emoji="🍔" size={16} emojiStyle="3D" />
            </EmojiStyleContext.Provider>
        );

        expect(spy).toHaveBeenCalledWith("🍔", "3D");
    });

    it("falls back to native text when image load fails", () => {
        const contextValue = {
            emojiStyle: "3D" as const,
            setEmojiStyle: jest.fn(),
            isLoaded: true,
        };

        const { getByTestId, getByText } = render(
            <EmojiStyleContext.Provider value={contextValue}>
                <FluentEmoji emoji="🍔" size={24} />
            </EmojiStyleContext.Provider>
        );

        const image: any = getByTestId("fluent-emoji-image");

        act(() => {
            if (image.props.onError) {
                image.props.onError();
            }
        });

        expect(getByText("🍔")).toBeTruthy();
    });
});
