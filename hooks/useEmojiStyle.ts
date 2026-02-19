/**
 * useEmojiStyle Hook
 *
 * Manages the user's emoji style preference (3D or Flat).
 * Persists to expo-secure-store so it survives app restarts.
 *
 * Usage:
 *   const { emojiStyle, setEmojiStyle, isLoaded } = useEmojiStyle();
 */

import * as SecureStore from 'expo-secure-store';
import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { EmojiStyle } from '../utils/fluentEmoji';

const STORAGE_KEY = 'moneystack_emoji_style';
const DEFAULT_STYLE: EmojiStyle = '3D';

interface EmojiStyleContextValue {
    emojiStyle: EmojiStyle;
    setEmojiStyle: (style: EmojiStyle) => void;
    isLoaded: boolean;
}

export const EmojiStyleContext = createContext<EmojiStyleContextValue>({
    emojiStyle: DEFAULT_STYLE,
    setEmojiStyle: () => { },
    isLoaded: false,
});

export function useEmojiStyle(): EmojiStyleContextValue {
    return useContext(EmojiStyleContext);
}

/**
 * Internal hook used by EmojiStyleProvider to manage state.
 */
export function useEmojiStyleState() {
    const [emojiStyle, setEmojiStyleState] = useState<EmojiStyle>(DEFAULT_STYLE);
    const [isLoaded, setIsLoaded] = useState(false);

    // Load persisted preference on mount
    useEffect(() => {
        SecureStore.getItemAsync(STORAGE_KEY)
            .then((value) => {
                if (value === '3D' || value === 'Flat') {
                    setEmojiStyleState(value);
                }
            })
            .catch(() => {
                // Fall through to default
            })
            .finally(() => {
                setIsLoaded(true);
            });
    }, []);

    const setEmojiStyle = useCallback((style: EmojiStyle) => {
        setEmojiStyleState(style);
        SecureStore.setItemAsync(STORAGE_KEY, style).catch(() => {
            // Non-critical — preference just won't persist this session
        });
    }, []);

    return { emojiStyle, setEmojiStyle, isLoaded };
}
