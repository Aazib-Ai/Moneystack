/**
 * EmojiStyleProvider
 *
 * Global React Context provider for the emoji style preference.
 * Wrap the root layout with this component so all screens have access.
 */

import React from 'react';
import { EmojiStyleContext, useEmojiStyleState } from '../hooks/useEmojiStyle';

interface EmojiStyleProviderProps {
    children: React.ReactNode;
}

export function EmojiStyleProvider({ children }: EmojiStyleProviderProps) {
    const state = useEmojiStyleState();

    return (
        <EmojiStyleContext.Provider value={state}>
            {children}
        </EmojiStyleContext.Provider>
    );
}
