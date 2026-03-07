import { Box, Text } from '@/components/ui';
import { generateStrategyPlan } from '@/services/loanCalculations';
import { LoanWithSummary, StrategyMode, StrategyPlan } from '@/types/loan';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, TouchableOpacity } from 'react-native';
import { useUnistyles } from 'react-native-unistyles';
import StrategyHelpSheet from './StrategyHelpSheet';

interface StrategyToggleProps {
    loans: LoanWithSummary[];
    strategyPlan: StrategyPlan;
    onStrategyChange: (mode: StrategyMode) => void;
}

export default function StrategyToggle({ loans, strategyPlan, onStrategyChange }: StrategyToggleProps) {
    const { theme } = useUnistyles();
    const activeLoans = loans.filter(l => l.remainingBalance > 0);

    if (activeLoans.length < 2) return null; // Strategy only useful with 2+ loans

    const [showHelp, setShowHelp] = React.useState(false);
    const plan = generateStrategyPlan(activeLoans, strategyPlan.strategyMode, strategyPlan.extraMonthly);
    const isSnowball = strategyPlan.strategyMode === 'snowball';



    return (
        <Box>
            <Box row align="center" justify="space-between" mb="md">
                <Box row align="center" style={{ gap: 8 }}>
                    <Text variant="caption" weight="bold" color="tertiary" style={{ letterSpacing: 0.5 }}>
                        STRATEGY:
                    </Text>
                    <TouchableOpacity
                        onPress={() => onStrategyChange(isSnowball ? 'avalanche' : 'snowball')}
                        activeOpacity={0.7}
                        style={{
                            backgroundColor: theme.colors.surface,
                            paddingHorizontal: 12,
                            paddingVertical: 6,
                            borderRadius: 16,
                            borderWidth: 1,
                            borderColor: theme.colors.border,
                            flexDirection: 'row',
                            alignItems: 'center',
                            gap: 6,
                        }}
                    >
                        <Text variant="caption" weight="bold" color="textHeading">
                            {isSnowball ? 'Snowball ⛄' : 'Avalanche 🏔️'}
                        </Text>
                        <Ionicons name="swap-vertical" size={14} color={theme.colors.tertiary} />
                    </TouchableOpacity>
                </Box>
                <TouchableOpacity onPress={() => setShowHelp(true)} style={{ padding: 4 }}>
                    <Ionicons name="information-circle-outline" size={20} color={theme.colors.tertiary} />
                </TouchableOpacity>
            </Box>

            {/* This Month's Plan */}
            {plan.targetLoan && (
                <Box>
                    <Box mt="md" mb="md">
                        <Text variant="caption" weight="bold" color="tertiary" style={{ letterSpacing: 0.5 }}>
                            THIS MONTH'S PLAN
                        </Text>
                    </Box>

                    <Box style={{ gap: 16 }}>
                        {plan.monthlyPlan.map((item, index) => (
                            <Box
                                key={item.loanId}
                                row
                                align="center"
                                justify="space-between"
                            >
                                <Box row align="center" flex={1}>
                                    <Box
                                        style={{
                                            width: 4,
                                            height: 32,
                                            backgroundColor: item.isTarget ? theme.colors.primary : theme.colors.border,
                                            borderRadius: 2,
                                            marginRight: 12,
                                        }}
                                    />
                                    <Box flex={1} pr="sm">
                                        <Text
                                            variant="body"
                                            weight={item.isTarget ? 'bold' : 'medium'}
                                            color={item.isTarget ? 'textHeading' : 'textBody'}
                                            numberOfLines={1}
                                        >
                                            {item.loanName}
                                        </Text>
                                        <Text
                                            variant="caption"
                                            color={item.isTarget ? 'textHeading' : 'tertiary'}
                                            weight={item.isTarget ? 'bold' : 'medium'}
                                            mt={2}
                                            style={{ letterSpacing: 0.5 }}
                                        >
                                            {item.isTarget ? 'STRATEGY FOCUS' : 'MINIMUM DUE'}
                                        </Text>
                                    </Box>
                                </Box>
                                <Box style={{ minWidth: 100, alignItems: 'flex-end' }}>
                                    <Text
                                        variant="body"
                                        weight={item.isTarget ? 'bold' : 'medium'}
                                        color={item.isTarget ? 'textHeading' : 'textBody'}
                                    >
                                        PKR {Math.round(item.payment).toLocaleString()}
                                    </Text>
                                </Box>
                            </Box>
                        ))}

                        {/* Strategy Tip Footer */}
                        <Box
                            row
                            align="flex-start"
                            mt="xs"
                            pt="md"
                            style={{
                                borderTopWidth: 1,
                                borderTopColor: theme.colors.border,
                            }}
                        >
                            <Text variant="caption" color="textHeading" style={{ lineHeight: 18 }}>
                                <Text variant="caption" weight="bold" color="textHeading">Tip: </Text>
                                {plan.reason}
                            </Text>
                        </Box>
                    </Box>
                </Box>
            )}

            <StrategyHelpSheet
                visible={showHelp}
                onClose={() => setShowHelp(false)}
            />
        </Box>
    );
}

const styles = StyleSheet.create({});
