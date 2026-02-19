/**
 * FluentEmoji Component
 *
 * Renders Microsoft Fluent Emojis as 3D or Flat PNG images via jsDelivr CDN.
 * expo-image handles memory+disk caching so repeat renders are instant.
 * Falls back to native <Text> if the emoji isn't in the slug map or fails to load.
 *
 * Usage:  <FluentEmoji emoji="🍔" size={24} />
 */

import { Image } from 'expo-image';
import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { useEmojiStyle } from '../../hooks/useEmojiStyle';
import { EmojiStyle, getFluentEmojiUrl } from '../../utils/fluentEmoji';

interface FluentEmojiProps {
    emoji: string;
    size: number;
    emojiStyle?: EmojiStyle;
    style?: object;
}

export const FluentEmoji: React.FC<FluentEmojiProps> = ({ emoji, size, emojiStyle: propStyle, style }) => {
    const { emojiStyle: globalStyle } = useEmojiStyle();
    const [imageFailed, setImageFailed] = useState(false);

    const activeStyle = propStyle || globalStyle;
    const url = getFluentEmojiUrl(emoji, activeStyle);

    // No mapping or image failed → native text
    if (!url || imageFailed) {
        return (
            <Text
                style={[
                    {
                        fontSize: size * 0.85,
                        textAlign: 'center',
                        includeFontPadding: false,
                        textAlignVertical: 'center',
                        lineHeight: size + 4,
                    },
                    style,
                ]}
            >
                {emoji}
            </Text>
        );
    }

    return (
        <View
            style={[
                {
                    width: size,
                    height: size,
                    alignItems: 'center',
                    justifyContent: 'center',
                },
                style,
            ]}
        >
            <Image
                source={{ uri: url }}
                style={{ width: size, height: size }}
                contentFit="contain"
                cachePolicy="memory-disk"
                onError={() => setImageFailed(true)}
                transition={100}
            />
        </View>
    );
};
