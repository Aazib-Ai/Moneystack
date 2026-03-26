import { Theme } from './tokens';

type TokenCategory = 'color' | 'spacing' | 'typography' | 'radii';

const warnInvalidToken = (
  category: TokenCategory,
  token: string,
  fallback: string,
) => {
  if (__DEV__) {
    console.warn(
      `[theme/validation] Invalid ${category} token "${token}". Falling back to "${fallback}".`,
    );
  }
};

const isObject = (value: unknown): value is Record<string, unknown> => {
  return typeof value === 'object' && value !== null;
};

export const validateColorToken = (
  theme: Theme,
  token: string,
  fallback: keyof Theme['colors'] = 'textBody',
): keyof Theme['colors'] => {
  if (Object.prototype.hasOwnProperty.call(theme.colors, token)) {
    return token as keyof Theme['colors'];
  }

  warnInvalidToken('color', token, fallback);
  return fallback;
};

export const validateSpacingToken = (
  theme: Theme,
  token: string,
  fallback: keyof Theme['spacing'] = 'md',
): keyof Theme['spacing'] => {
  if (Object.prototype.hasOwnProperty.call(theme.spacing, token)) {
    return token as keyof Theme['spacing'];
  }

  warnInvalidToken('spacing', token, fallback);
  return fallback;
};

export const validateRadiiToken = (
  theme: Theme,
  token: string,
  fallback: keyof Theme['radii'] = 'card',
): keyof Theme['radii'] => {
  if (Object.prototype.hasOwnProperty.call(theme.radii, token)) {
    return token as keyof Theme['radii'];
  }

  warnInvalidToken('radii', token, fallback);
  return fallback;
};

export const validateTypographyToken = (
  theme: Theme,
  token: string,
  fallback: keyof Theme['typography']['fontSize'] = 'body',
): keyof Theme['typography']['fontSize'] => {
  if (Object.prototype.hasOwnProperty.call(theme.typography.fontSize, token)) {
    return token as keyof Theme['typography']['fontSize'];
  }

  warnInvalidToken('typography', token, fallback);
  return fallback;
};

export const detectHardcodedStyleValues = (
  style: unknown,
): { hasHardcodedColor: boolean; hasHardcodedRadius: boolean; hasHardcodedSpacing: boolean } => {
  let hasHardcodedColor = false;
  let hasHardcodedRadius = false;
  let hasHardcodedSpacing = false;

  const scan = (value: unknown, keyHint?: string) => {
    if (typeof value === 'string') {
      if (/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(value) || /^rgb\(/i.test(value) || /^rgba\(/i.test(value)) {
        hasHardcodedColor = true;
      }
      return;
    }

    if (typeof value === 'number' && keyHint) {
      if (/radius/i.test(keyHint) && value > 0) {
        hasHardcodedRadius = true;
      }

      if (/(padding|margin|gap|top|right|bottom|left|width|height)/i.test(keyHint) && value > 0) {
        hasHardcodedSpacing = true;
      }
      return;
    }

    if (Array.isArray(value)) {
      value.forEach((item) => scan(item, keyHint));
      return;
    }

    if (isObject(value)) {
      Object.entries(value).forEach(([key, nestedValue]) => scan(nestedValue, key));
    }
  };

  scan(style);

  return {
    hasHardcodedColor,
    hasHardcodedRadius,
    hasHardcodedSpacing,
  };
};
