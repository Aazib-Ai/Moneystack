import { Box, Text } from '@/components/ui';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useUnistyles } from 'react-native-unistyles';

export default function TransactionScreen() {
    const { theme } = useUnistyles();

    return (
        <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
            <Box flex={1} center>
                <Text variant="heading" color="textHeading">Transactions</Text>
            </Box>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
});
