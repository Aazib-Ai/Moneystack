import { Ionicons } from '@expo/vector-icons';

export interface CategoryStyle {
    icon: keyof typeof Ionicons.glyphMap;
    color: string;
    bgColor: string;
    label: string;
}

const CATEGORY_MAP: Record<string, CategoryStyle> = {
    'shopping': {
        icon: 'cart',
        color: '#E91E63',
        bgColor: '#FCE4EC',
        label: 'Shopping'
    },
    'food': {
        icon: 'restaurant',
        color: '#FF9800',
        bgColor: '#FFF3E0',
        label: 'Food & Dining'
    },
    'transport': {
        icon: 'bus',
        color: '#2196F3',
        bgColor: '#E3F2FD',
        label: 'Transportation'
    },
    'entertainment': {
        icon: 'play-circle',
        color: '#9C27B0',
        bgColor: '#F3E5F5',
        label: 'Entertainment'
    },
    'health': {
        icon: 'medical',
        color: '#4CAF50',
        bgColor: '#E8F5E9',
        label: 'Health & Fitness'
    },
    'income': {
        icon: 'cash',
        color: '#2E7D32',
        bgColor: '#E8F5E9',
        label: 'Income'
    },
    'clothing': {
        icon: 'shirt',
        color: '#673AB7',
        bgColor: '#EDE7F6',
        label: 'Clothing'
    },
    'subscription': {
        icon: 'videocam',
        color: '#F44336',
        bgColor: '#FFEBEE',
        label: 'Subscription'
    },
    'services': {
        icon: 'construct',
        color: '#607D8B',
        bgColor: '#ECEFF1',
        label: 'Services'
    },
    'uncategorized': {
        icon: 'help-circle',
        color: '#9E9E9E',
        bgColor: '#F5F5F5',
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
