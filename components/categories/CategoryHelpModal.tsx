import { Box, Text } from '@/components/ui';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import {
    Modal,
    Pressable,
    ScrollView,
    StyleSheet,
    View
} from 'react-native';
import { useUnistyles } from 'react-native-unistyles';

interface CategoryHelpModalProps {
    visible: boolean;
    onClose: () => void;
}

export const CategoryHelpModal: React.FC<CategoryHelpModalProps> = ({
    visible,
    onClose,
}) => {
    const { theme } = useUnistyles();

    const sections = [
        {
            title: "Budget Rules (50/30/20)",
            description: "Classify expenses to track your financial balance automatically. This is a classic budgeting method.",
            items: [
                {
                    label: "Need (50%)",
                    icon: "shield-checkmark",
                    text: "Essential survival expenses like rent, groceries, and utilities."
                },
                {
                    label: "Want (30%)",
                    icon: "gift",
                    text: "Discretionary lifestyle spending like dining out, hobbies, and travel."
                },
                {
                    label: "Exclude",
                    icon: "ban",
                    text: "Non-budget items like reimbursed work expenses or tax payments."
                }
            ]
        },
        {
            title: "Money Dials",
            description: "Prioritize what matters most to you and spend without guilt.",
            items: [
                {
                    label: "Heart (Love)",
                    icon: "heart",
                    text: "Mark categories you LOVE spending on. These are areas where you shouldn't feel restricted."
                }
            ]
        }
    ];

    return (
        <Modal
            visible={visible}
            transparent
            animationType="fade"
            onRequestClose={onClose}
        >
            <Pressable style={styles.backdrop} onPress={onClose}>
                <View style={styles.centeredView}>
                    <Pressable
                        style={[
                            styles.modalContainer,
                            {
                                backgroundColor: theme.colors.surface,
                                borderRadius: theme.radii.card,
                                shadowColor: theme.colors.shadow,
                            }
                        ]}
                        onPress={(e) => e.stopPropagation()}
                    >
                        {/* Header */}
                        <Box row justify="space-between" align="center" mb="lg">
                            <Text variant="title" weight="bold" color="textHeading">Category Guide</Text>
                            <Pressable onPress={onClose} hitSlop={12}>
                                <Ionicons name="close" size={24} color={theme.colors.textHeading} />
                            </Pressable>
                        </Box>

                        <ScrollView showsVerticalScrollIndicator={false}>
                            {sections.map((section, index) => (
                                <Box key={section.title} mb={index === sections.length - 1 ? undefined : 'xl'}>
                                    <Text variant="subheading" weight="bold" color="textHeading" style={{ marginBottom: 4 }}>
                                        {section.title}
                                    </Text>
                                    <Text variant="body" weight="medium" color="textHeading" style={{ marginBottom: 16, opacity: 0.9 }}>
                                        {section.description}
                                    </Text>

                                    <Box gap="md">
                                        {section.items.map((item, itemIndex) => (
                                            <Box
                                                key={itemIndex}
                                                row
                                                gap="md"
                                                align="center"
                                                style={{
                                                    backgroundColor: theme.colors.background,
                                                    padding: 12,
                                                    borderRadius: theme.radii.small,
                                                    borderWidth: 1,
                                                    borderColor: theme.colors.border,
                                                }}
                                            >
                                                <View
                                                    style={{
                                                        width: 40,
                                                        height: 40,
                                                        borderRadius: 20,
                                                        backgroundColor: theme.colors.surface,
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        borderWidth: 1,
                                                        borderColor: theme.colors.border,
                                                    }}
                                                >
                                                    <Ionicons name={item.icon as any} size={20} color={theme.colors.textHeading} />
                                                </View>
                                                <Box style={{ flex: 1 }}>
                                                    <Text variant="body" weight="bold" color="textHeading">
                                                        {item.label}
                                                    </Text>
                                                    <Text variant="caption" weight="medium" color="textHeading" style={{ marginTop: 2, lineHeight: 18, opacity: 0.85 }}>
                                                        {item.text}
                                                    </Text>
                                                </Box>
                                            </Box>
                                        ))}
                                    </Box>
                                </Box>
                            ))}
                        </ScrollView>

                        <Box mt="xl">
                            <Pressable
                                style={[
                                    styles.button,
                                    {
                                        backgroundColor: theme.colors.primary,
                                        borderRadius: theme.radii.button,
                                    }
                                ]}
                                onPress={onClose}
                            >
                                <Text variant="subheading" weight="bold" color="textOnPrimary">
                                    Got it
                                </Text>
                            </Pressable>
                        </Box>
                    </Pressable>
                </View>
            </Pressable>
        </Modal>
    );
};

const styles = StyleSheet.create({
    backdrop: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.6)',
        justifyContent: 'center',
        padding: 24,
    },
    centeredView: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalContainer: {
        padding: 24,
        maxHeight: '85%',
        width: '100%',
        maxWidth: 400,
        elevation: 5,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
    },
    button: {
        height: 54,
        alignItems: 'center',
        justifyContent: 'center',
    }
});
