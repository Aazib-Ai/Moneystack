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
            description: "Classify expenses to track your financial balance automatically.",
            items: [
                {
                    label: "Need (50%)",
                    icon: "shield-checkmark",
                    color: theme.colors.expense, // Using expense color for needs
                    text: "Essential survival expenses like rent, groceries, and utilities."
                },
                {
                    label: "Want (30%)",
                    icon: "gift",
                    color: theme.colors.primary,
                    text: "Discretionary lifestyle spending like dining out, hobbies, and travel."
                },
                {
                    label: "Exclude",
                    icon: "ban",
                    color: theme.colors.tertiary,
                    text: "Non-budget items like reimbursed work expenses or tax payments."
                }
            ]
        },
        {
            title: "Money Dials",
            description: "Prioritize what matters most to you.",
            items: [
                {
                    label: "Heart (Love)",
                    icon: "heart",
                    color: theme.colors.moneyDial,
                    text: "Mark categories you LOVE spending on. These are your priority areas where you shouldn't feel guilty about spending."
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
                            <Text variant="title" weight="bold">Category Guide</Text>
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
                                    <Text variant="body" color="textBody" style={{ marginBottom: 16, opacity: 0.8 }}>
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
                                                }}
                                            >
                                                <View
                                                    style={{
                                                        width: 40,
                                                        height: 40,
                                                        borderRadius: 20,
                                                        backgroundColor: item.color + '15',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                    }}
                                                >
                                                    <Ionicons name={item.icon as any} size={20} color={item.color} />
                                                </View>
                                                <Box style={{ flex: 1 }}>
                                                    <Text variant="body" weight="bold" color="textHeading">
                                                        {item.label}
                                                    </Text>
                                                    <Text variant="caption" color="textBody" style={{ marginTop: 2, lineHeight: 18 }}>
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
                                <Text variant="subheading" weight="bold" color="secondary">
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
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        padding: 20,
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
        maxWidth: 400, // Good for extensive tablets
        elevation: 5,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
    },
    button: {
        height: 50,
        alignItems: 'center',
        justifyContent: 'center',
    }
});
