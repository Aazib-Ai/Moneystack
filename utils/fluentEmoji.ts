/**
 * Fluent Emoji URL Builder — 3D Only
 *
 * Builds jsDelivr CDN URLs for Microsoft Fluent Emoji 3D PNG assets.
 * EmojiStyle is kept in the signature for forward-compatibility but only '3D' is used.
 *
 * URL: https://cdn.jsdelivr.net/gh/microsoft/fluentui-emoji@latest/assets/{Slug}/3D/{snake}_3d.png
 */

import { EMOJI_TO_SLUG } from './emojiMap';

export type EmojiStyle = '3D';

const CDN_BASE = 'https://cdn.jsdelivr.net/gh/microsoft/fluentui-emoji@latest/assets';

function slugToSnake(slug: string): string {
    return slug.toLowerCase().replace(/ /g, '_');
}

export function getFluentEmojiUrl(emoji: string, _style: EmojiStyle = '3D'): string | null {
    const slug = EMOJI_TO_SLUG[emoji];
    if (!slug) return null;

    const snakeSlug = slugToSnake(slug);
    const encodedSlug = encodeURIComponent(slug);

    return `${CDN_BASE}/${encodedSlug}/3D/${snakeSlug}_3d.png`;
}
