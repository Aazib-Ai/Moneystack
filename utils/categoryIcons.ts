import { Ionicons } from '@expo/vector-icons';
import { palette } from '../theme/palette';

export interface CategoryStyle {
    icon: keyof typeof Ionicons.glyphMap;
    color: string;
    bgColor: string;
    label: string;
}

const CATEGORY_MAP: Record<string, CategoryStyle> = {
    'shopping': {
        icon: 'cart',
        color: palette.categoryPink,
        bgColor: palette.categoryPinkLight,
        label: 'Shopping'
    },
    'food': {
        icon: 'restaurant',
        color: palette.categoryOrange,
        bgColor: palette.categoryOrangeLight,
        label: 'Food & Dining'
    },
    'transport': {
        icon: 'bus',
        color: palette.categoryBlue,
        bgColor: palette.categoryBlueLight,
        label: 'Transportation'
    },
    'entertainment': {
        icon: 'play-circle',
        color: palette.categoryPurple,
        bgColor: palette.categoryPurpleLight,
        label: 'Entertainment'
    },
    'health': {
        icon: 'medical',
        color: palette.categoryGreen,
        bgColor: palette.categoryGreenLight,
        label: 'Health & Fitness'
    },
    'income': {
        icon: 'cash',
        color: palette.categoryDeepGreen,
        bgColor: palette.categoryGreenLight,
        label: 'Income'
    },
    'clothing': {
        icon: 'shirt',
        color: palette.categoryDeepPurple,
        bgColor: palette.categoryDeepPurpleLight,
        label: 'Clothing'
    },
    'subscription': {
        icon: 'videocam',
        color: palette.red,
        bgColor: palette.categoryRedLight,
        label: 'Subscription'
    },
    'services': {
        icon: 'construct',
        color: palette.categoryGrey,
        bgColor: palette.categoryGreyLight,
        label: 'Services'
    },
    'uncategorized': {
        icon: 'help-circle',
        color: palette.categoryNeutral,
        bgColor: palette.categoryNeutralLight,
        label: 'Uncategorized'
    }
};

export const getCategoryStyle = (categoryId?: string, note?: string): CategoryStyle => {
    const searchStr = (categoryId || note || '').toLowerCase();

    if (searchStr.includes('fashion') || searchStr.includes('clothing') || searchStr.includes('store')) {
        return CATEGORY_MAP['clothing'];
    }
    if (searchStr.includes('food') || searchStr.includes('dining') || searchStr.includes('restaurant') || searchStr.includes('pizza')) {
        return CATEGORY_MAP['food'];
    }
    if (searchStr.includes('transport') || searchStr.includes('fuel') || searchStr.includes('bus') || searchStr.includes('taxi')) {
        return CATEGORY_MAP['transport'];
    }
    if (searchStr.includes('stream') || searchStr.includes('netflix') || searchStr.includes('music')) {
        return CATEGORY_MAP['subscription'];
    }
    if (searchStr.includes('payment') || searchStr.includes('client') || searchStr.includes('salary') || searchStr.includes('income')) {
        return CATEGORY_MAP['income'];
    }
    if (searchStr.includes('design') || searchStr.includes('service')) {
        return CATEGORY_MAP['services'];
    }

    return CATEGORY_MAP['uncategorized'];
};
