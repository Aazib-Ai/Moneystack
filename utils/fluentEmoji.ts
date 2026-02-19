/**
 * Fluent Emoji URL Builder
 *
 * Builds jsDelivr CDN URLs for Microsoft Fluent Emoji assets (3D and Flat).
 *
 * URL: https://cdn.jsdelivr.net/gh/microsoft/fluentui-emoji@latest/assets/{Slug}/{Style}/{snake}_{suffix}.png
 */

import { EMOJI_TO_SLUG } from './emojiMap';

export type EmojiStyle = '3D' | 'Flat';

const CDN_BASE = 'https://cdn.jsdelivr.net/gh/microsoft/fluentui-emoji@latest/assets';

function slugToSnake(slug: string): string {
    return slug.toLowerCase().replace(/ /g, '_');
}

export function getFluentEmojiUrl(emoji: string, style: EmojiStyle = '3D'): string | null {
    const slug = EMOJI_TO_SLUG[emoji];
    if (!slug) return null;

    const snakeSlug = slugToSnake(slug);
    const encodedSlug = encodeURIComponent(slug);

    const styleDir = style === '3D' ? '3D' : 'Flat';
    const styleSuffix = style === '3D' ? '3d' : 'flat';

    return `${CDN_BASE}/${encodedSlug}/${styleDir}/${snakeSlug}_${styleSuffix}.png`;
}
