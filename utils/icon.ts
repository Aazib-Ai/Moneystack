/**
 * Emoji Detection Utility
 * 
 * Robust check for emojis vs Ionicons.
 */

/**
 * Checks if a string is likely an emoji.
 * Ionicons names are always alphanumeric with dashes (e.g. 'cart', 'trending-down').
 * Emojis are non-ASCII or multi-byte characters.
 */
export const isEmoji = (str: string): boolean => {
    if (!str) return false;

    // Simple heuristic: if it contains any character outside the standard 
    // alphanumeric and dash range used by Ionicons, it's likely an emoji.
    return !/^[a-z0-9-]+$/.test(str);
};
