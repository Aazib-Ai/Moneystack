import React from "react";
import { render, renderHook } from "@testing-library/react-native";

import { Box, ErrorMessage, Text } from "@/components/ui";
import { useThemeColor } from "@/hooks/use-theme-color";
import { Colors } from "@/constants/theme";

jest.mock("react-native-unistyles", () => {
    const theme = {
        colors: {
            primary: "#00ff00",
            secondary: "#ffffff",
            background: "#000000",
            surface: "#111111",
            textHeading: "#eeeeee",
            textBody: "#cccccc",
            inverseText: "#000000",
            tertiary: "#999999",
            error: "#ff0000",
            errorSurface: "#330000",
            border: "#333333",
            activeTab: "#00aa00",
            textOnActiveTab: "#ffffff",
            expense: "#aa0000",
            income: "#00aa00",
            success: "#00ff00",
        },
        spacing: {
            xs: 4,
            sm: 8,
            md: 12,
            lg: 24,
            xl: 32,
            xxl: 40,
        },
        radii: {
            input: 12,
            card: 16,
        },
        typography: {
            fontFamily: {
                regular: "SpaceGrotesk-Regular",
                medium: "SpaceGrotesk-Medium",
                semibold: "SpaceGrotesk-SemiBold",
                bold: "SpaceGrotesk-Bold",
            },
        },
    };

    return {
        useUnistyles: () => ({ theme }),
    };
});

jest.mock("@/hooks/use-color-scheme", () => ({
    useColorScheme: jest.fn(() => "light"),
}));

describe("Box – spacing and background tokens", () => {
    it("applies margin, padding, and background from spacing and color tokens", () => {
        const { getByTestId } = render(
            <Box testID="box" mt="lg" px="sm" bg="primary" />
        );

        const view: any = getByTestId("box");
        const styleArray = Array.isArray(view.props.style)
            ? view.props.style
            : [view.props.style];

        expect(styleArray).toEqual(
            expect.arrayContaining([
                expect.objectContaining({
                    marginTop: 24,
                    paddingLeft: 8,
                    paddingRight: 8,
                    backgroundColor: "#00ff00",
                }),
            ])
        );
    });
});

describe("Text – typography variants and spacing tokens", () => {
    it("uses theme colors and spacing tokens for heading variant", () => {
        const { getByText } = render(
            <Text variant="heading" color="primary" mt="lg">
                Heading
            </Text>
        );

        const text: any = getByText("Heading");
        const styleArray = Array.isArray(text.props.style)
            ? text.props.style
            : [text.props.style];

        expect(styleArray).toEqual(
            expect.arrayContaining([
                expect.objectContaining({
                    color: "#00ff00",
                    marginTop: 24,
                }),
            ])
        );
    });
});

describe("ErrorMessage – error and surface tokens", () => {
    it("returns null when message is empty", () => {
        const { queryByText } = render(<ErrorMessage message="" />);
        expect(queryByText("")).toBeNull();
    });

    it("returns null when show is false", () => {
        const { queryByText } = render(
            <ErrorMessage message="Something went wrong" show={false} />
        );
        expect(queryByText("Something went wrong")).toBeNull();
    });

    it("renders error icon and message using theme error colors", () => {
        const { getByText, getByTestId } = render(
            <ErrorMessage message="Theme error" />
        );

        expect(getByText("Theme error")).toBeTruthy();

        const icon = getByTestId("icon-alert-circle");
        expect(icon.props.color).toBe("#ff0000");
    });
});

describe("useThemeColor – light and dark schemes", () => {
    it("prefers explicit color from props for current scheme", () => {
        const { result } = renderHook(() =>
            useThemeColor({ light: "#123456" }, "text")
        );

        expect(result.current).toBe("#123456");
    });

    it("falls back to Colors.* tokens when props are not provided", () => {
        const { result } = renderHook(() => useThemeColor({}, "text"));

        expect(result.current).toBe(Colors.light.text);
    });

    it("resolves dark scheme colors when system theme is dark", () => {
        const { useColorScheme } = require("@/hooks/use-color-scheme");
        (useColorScheme as jest.Mock).mockReturnValue("dark");

        const { result } = renderHook(() =>
            useThemeColor({}, "background")
        );

        expect(result.current).toBe(Colors.dark.background);
    });
});
