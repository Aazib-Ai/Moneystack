/**
 * LoanPickerSheet
 *
 * Bottom sheet for selecting a loan.
 * Modeled after CategoryPickerSheet — 4-column grid,
 * icon + name per loan, with per-loan color tinting.
 */

import { Box, Text } from '@/components/ui';
import { FluentEmoji } from '@/components/ui/FluentEmoji';
import { LoanWithSummary } from '@/types/loan';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import React from 'react';
import {
    FlatList,
    Modal,
    Pressable,
    StyleSheet,
    TouchableOpacity,
    View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useUnistyles } from 'react-native-unistyles';

interface LoanPickerSheetProps {
    visible: boolean;
    onClose: () => void;
    loans: LoanWithSummary[];
    selectedLoanId?: string;
    onSelect: (loan: LoanWithSummary) => void;
    noModal?: boolean;
}

export const LoanPickerSheet: React.FC<LoanPickerSheetProps> = ({
    visible,
    onClose,
    loans,
    selectedLoanId,
    onSelect,
    noModal = false,
}) => {
    const { theme } = useUnistyles();
    const insets = useSafeAreaInsets();

    const getLoanColor = (loan: LoanWithSummary): string => {
        return (theme.colors as any)[loan.color] || theme.colors.loanAccent;
    };

    const renderContent = () => (
        <Box flex={1} justify="flex-end">
            <Box
                bg="surface"
                style={[
                    styles.sheet,
                    {
                        borderTopLeftRadius: 32,
                        borderTopRightRadius: 32,
                        maxHeight: '80%',
                        paddingBottom: Math.max(insets.bottom, 24),
                        shadowColor: theme.colors.shadow,
                    },
                ]}
            >
                {/* Handle */}
                <Box center mt="xs" mb="md">
                    <View style={[styles.handle, { backgroundColor: theme.colors.border }]} />
                </Box>

                {/* Header */}
                <Box row justify="space-between" align="center" mb="xl" px="sm">
                    <Text variant="subheading" weight="bold">
                        Select Loan
                    </Text>
                    <TouchableOpacity
                        onPress={onClose}
                        style={[styles.closeButton, { backgroundColor: theme.colors.background }]}
                    >
                        <Ionicons name="close" size={20} color={theme.colors.textBody} />
                    </TouchableOpacity>
                </Box>

                {loans.length === 0 ? (
                    <Box center py="xl" px="lg">
                        <Text variant="body" color="tertiary" center>
                            No loans added yet.{'\n'}Add a loan on the Loans page first.
                        </Text>
                    </Box>
                ) : (
                    <FlatList
                        data={loans}
                        keyExtractor={(item) => item.id}
                        numColumns={4}
                        showsVerticalScrollIndicator={false}
                        renderItem={({ item }) => {
                            const isSelected = item.id === selectedLoanId;
                            const loanColor = getLoanColor(item);

                            return (
                                <TouchableOpacity
                                    onPress={() => {
                                        Haptics.selectionAsync();
                                        onSelect(item);
                                        onClose();
                                    }}
                                    style={styles.loanItem}
                                >
                                    <Box center>
                                        <Box
                                            center
                                            style={[
                                                styles.iconBg,
                                                {
                                                    backgroundColor: isSelected ? loanColor + '25' : loanColor + '12',
                                                    borderColor: isSelected ? loanColor : 'transparent',
                                                }
                                            ]}
                                        >
                                            <FluentEmoji emoji={item.icon} size={24} />

                                            {isSelected && (
                                                <View style={[
                                                    styles.selectedBadge,
                                                    {
                                                        backgroundColor: loanColor,
                                                        borderColor: theme.colors.surface,
                                                        shadowColor: theme.colors.shadow,
                                                    }
                                                ]}>
                                                    <Ionicons name="checkmark" size={12} color={theme.colors.surface} />
                                                </View>
                                            )}
                                        </Box>
                                        <Text
                                            variant="caption"
                                            center
                                            mt="xs"
                                            weight={isSelected ? 'bold' : 'medium'}
                                            color={isSelected ? 'textHeading' : 'textBody'}
                                            numberOfLines={1}
                                            style={{ fontSize: 11 }}
                                        >
                                            {item.name}
                                        </Text>
                                    </Box>
                                </TouchableOpacity>
                            );
                        }}
                    />
                )}
            </Box>
        </Box>
    );

    if (noModal) {
        if (!visible) return null;
        return (
            <View style={[StyleSheet.absoluteFill, { zIndex: 100 }]}>
                {renderContent()}
            </View>
        );
    }

    return (
        <Modal
            visible={visible}
            transparent
            animationType="slide"
            onRequestClose={onClose}
        >
            <Pressable style={styles.backdrop} onPress={onClose} />
            {renderContent()}
        </Modal>
    );
};

const styles = StyleSheet.create({
    backdrop: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'transparent',
    },
    sheet: {
        paddingTop: 12,
        paddingHorizontal: 20,
        elevation: 24,
        shadowOffset: { width: 0, height: -10 },
        shadowOpacity: 0.15,
        shadowRadius: 20,
    },
    handle: {
        width: 40,
        height: 4,
        borderRadius: 2,
    },
    closeButton: {
        width: 36,
        height: 36,
        borderRadius: 18,
        alignItems: 'center',
        justifyContent: 'center',
    },
    loanItem: {
        width: '25%',
        paddingVertical: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
    iconBg: {
        width: 64,
        height: 64,
        borderRadius: 26,
        position: 'relative',
        borderWidth: 1.5,
    },
    selectedBadge: {
        position: 'absolute',
        top: -2,
        right: -2,
        width: 20,
        height: 20,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
        elevation: 3,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.15,
        shadowRadius: 3,
        borderWidth: 1.5,
    },
});
