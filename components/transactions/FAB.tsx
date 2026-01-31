/**
 * FAB (Floating Action Button)
 * 
 * Primary action button for adding transactions.
 */

import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { useUnistyles } from 'react-native-unistyles';

interface FABProps {
    onPress: () => void;
}

export const FAB: React.FC<FABProps> = ({ onPress }) => {
    const { theme } = useUnistyles();

    return (
        <Pressable
            style={[
                styles.fab,
                {
                    backgroundColor: theme.colors.primary,
                },
            ]}
            onPress={onPress}
            android_ripple={{ color: 'rgba(0,0,0,0.1)' }}
        >
            <Ionicons name="add" size={28} color={theme.colors.secondary} />
        </Pressable>
    );
};

const styles = StyleSheet.create({
    fab: {
        position: 'absolute',
        right: 24,
        bottom: 24,
        width: 64,
        height: 64,
        borderRadius: 32,
        alignItems: 'center',
        justifyContent: 'center',
        elevation: 8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
    },
});
