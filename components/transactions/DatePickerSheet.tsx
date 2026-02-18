/**
 * DatePickerSheet
 *
 * A premium, custom-built bottom sheet for date selection.
 * Replaces the native date picker with a design that matches the app's aesthetic.
 */

import { Box, Text } from '@/components/ui';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import React, { useEffect, useMemo, useState } from 'react';
import {
    Modal,
    Pressable,
    StyleSheet,
    TouchableOpacity,
    View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useUnistyles } from 'react-native-unistyles';

interface DatePickerSheetProps {
    visible: boolean;
    onClose: () => void;
    date: Date;
    onSelect: (date: Date) => void;
    noModal?: boolean;
}

const DAYS_OF_WEEK = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

export const DatePickerSheet: React.FC<DatePickerSheetProps> = ({
    visible,
    onClose,
    date,
    onSelect,
    noModal = false,
}) => {
    const { theme } = useUnistyles();
    const insets = useSafeAreaInsets();

    // internal state for the calendar view (which month we are looking at)
    const [viewDate, setViewDate] = useState(date);

    // Reset view to selected date when opening
    useEffect(() => {
        if (visible) {
            setViewDate(date);
        }
    }, [visible, date]);

    const handlePrevMonth = () => {
        Haptics.selectionAsync();
        setViewDate(prev => {
            const newDate = new Date(prev);
            newDate.setMonth(prev.getMonth() - 1);
            return newDate;
        });
    };

    const handleNextMonth = () => {
        Haptics.selectionAsync();
        setViewDate(prev => {
            const newDate = new Date(prev);
            newDate.setMonth(prev.getMonth() + 1);
            return newDate;
        });
    };

    const handleSelectDay = (day: number) => {
        Haptics.selectionAsync();
        const newDate = new Date(viewDate);
        newDate.setDate(day);
        onSelect(newDate);
        onClose();
    };

    const handleToday = () => {
        Haptics.selectionAsync();
        const today = new Date();
        onSelect(today);
        onClose();
    };

    // Calendar Calculations
    const calendarData = useMemo(() => {
        const year = viewDate.getFullYear();
        const month = viewDate.getMonth();

        // First day of the month
        const firstDay = new Date(year, month, 1);
        const startingDayOfWeek = firstDay.getDay(); // 0 = Sunday

        // Days in this month
        const daysInMonth = new Date(year, month + 1, 0).getDate();

        // Days in previous month (for padding if needed, though we usually just use empty slots)
        // const daysInPrevMonth = new Date(year, month, 0).getDate();

        const weeks: (number | null)[][] = [];
        let currentWeek: (number | null)[] = [];

        // Fill initial empty slots
        for (let i = 0; i < startingDayOfWeek; i++) {
            currentWeek.push(null);
        }

        // Fill days
        for (let day = 1; day <= daysInMonth; day++) {
            currentWeek.push(day);
            if (currentWeek.length === 7) {
                weeks.push(currentWeek);
                currentWeek = [];
            }
        }

        // Fill remaining slots
        if (currentWeek.length > 0) {
            while (currentWeek.length < 7) {
                currentWeek.push(null);
            }
            weeks.push(currentWeek);
        }

        return weeks;
    }, [viewDate]);

    const isToday = (day: number) => {
        const today = new Date();
        return (
            today.getDate() === day &&
            today.getMonth() === viewDate.getMonth() &&
            today.getFullYear() === viewDate.getFullYear()
        );
    };

    const isSelected = (day: number) => {
        return (
            date.getDate() === day &&
            date.getMonth() === viewDate.getMonth() &&
            date.getFullYear() === viewDate.getFullYear()
        );
    };

    if (!visible) return null;


    if (noModal) {
        if (!visible) return null;
        return (
            <View style={[StyleSheet.absoluteFill, { zIndex: 100 }]}>
                <Box flex={1} justify="flex-end">
                    <Pressable style={styles.backdrop} onPress={onClose} />
                    <Box
                        bg="surface"
                        style={[
                            styles.sheet,
                            {
                                borderTopLeftRadius: 32,
                                borderTopRightRadius: 32,
                                paddingBottom: Math.max(insets.bottom, 24),
                                shadowColor: theme.colors.shadow,
                            },
                        ]}
                    >
                        {/* Handle */}
                        <Box center mt="xs" mb="md">
                            <View style={[styles.handle, { backgroundColor: theme.colors.border }]} />
                        </Box>

                        {/* Header: Month Navigation */}
                        <Box row justify="space-between" align="center" mb="lg" px="sm">
                            <TouchableOpacity onPress={handlePrevMonth} style={styles.navButton}>
                                <Ionicons name="chevron-back" size={24} color={theme.colors.textBody} />
                            </TouchableOpacity>

                            <Text variant="subheading" weight="bold">
                                {viewDate.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}
                            </Text>

                            <TouchableOpacity onPress={handleNextMonth} style={styles.navButton}>
                                <Ionicons name="chevron-forward" size={24} color={theme.colors.textBody} />
                            </TouchableOpacity>
                        </Box>

                        {/* Weekday Headers */}
                        <Box row mb="sm">
                            {DAYS_OF_WEEK.map(day => (
                                <Box key={day} flex={1} center>
                                    <Text variant="caption" color="tertiary" weight="bold">
                                        {day}
                                    </Text>
                                </Box>
                            ))}
                        </Box>

                        {/* Calendar Grid */}
                        <Box mb="xl">
                            {calendarData.map((week, wIndex) => (
                                <Box key={wIndex} row mb="sm" style={{ height: 44 }}>
                                    {week.map((day, dIndex) => {
                                        if (day === null) {
                                            return <Box key={`${wIndex}-${dIndex}`} flex={1} />;
                                        }

                                        const selected = isSelected(day);
                                        const today = isToday(day);

                                        return (
                                            <TouchableOpacity
                                                key={`${wIndex}-${dIndex}`}
                                                style={{ flex: 1 }}
                                                onPress={() => handleSelectDay(day)}
                                            >
                                                <Box
                                                    flex={1}
                                                    center
                                                    style={{
                                                        borderRadius: 12,
                                                        backgroundColor: selected
                                                            ? theme.colors.primary
                                                            : today
                                                                ? theme.colors.background
                                                                : 'transparent',
                                                        borderWidth: today && !selected ? 1 : 0,
                                                        borderColor: theme.colors.primary,
                                                    }}
                                                >
                                                    <Text
                                                        weight={selected || today ? 'bold' : 'regular'}
                                                        style={{
                                                            color: selected
                                                                ? theme.colors.surface
                                                                : today
                                                                    ? theme.colors.primary
                                                                    : theme.colors.textBody
                                                        }}
                                                    >
                                                        {day}
                                                    </Text>
                                                </Box>
                                            </TouchableOpacity>
                                        );
                                    })}
                                </Box>
                            ))}
                        </Box>

                        {/* Footer Actions */}
                        <Box row justify="center" gap="md">
                            <TouchableOpacity
                                onPress={onClose}
                                style={[styles.footerButton, { borderColor: theme.colors.border }]}
                            >
                                <Text weight="bold" color="textBody">Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                onPress={handleToday}
                                style={[styles.footerButton, { backgroundColor: theme.colors.primary, borderColor: theme.colors.primary }]}
                            >
                                <Text weight="bold" color="surface">Jump to Today</Text>
                            </TouchableOpacity>
                        </Box>
                    </Box>
                </Box>
            </View>
        );
    }

    return (
        <Modal
            visible={visible}
            transparent
            animationType="fade"
            onRequestClose={onClose}
        >
            <View style={StyleSheet.absoluteFill}>
                {/* Backdrop */}
                <Pressable style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(0,0,0,0.4)' }]} onPress={onClose} />

                <Box flex={1} justify="flex-end">
                    <Box
                        bg="surface"
                        style={[
                            styles.sheet,
                            {
                                borderTopLeftRadius: 32,
                                borderTopRightRadius: 32,
                                paddingBottom: Math.max(insets.bottom, 24),
                                shadowColor: theme.colors.shadow,
                            },
                        ]}
                    >
                        {/* Handle */}
                        <Box center mt="xs" mb="md">
                            <View style={[styles.handle, { backgroundColor: theme.colors.border }]} />
                        </Box>

                        {/* Header: Month Navigation */}
                        <Box row justify="space-between" align="center" mb="lg" px="sm">
                            <TouchableOpacity onPress={handlePrevMonth} style={styles.navButton}>
                                <Ionicons name="chevron-back" size={24} color={theme.colors.textBody} />
                            </TouchableOpacity>

                            <Text variant="subheading" weight="bold">
                                {viewDate.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}
                            </Text>

                            <TouchableOpacity onPress={handleNextMonth} style={styles.navButton}>
                                <Ionicons name="chevron-forward" size={24} color={theme.colors.textBody} />
                            </TouchableOpacity>
                        </Box>

                        {/* Weekday Headers */}
                        <Box row mb="sm">
                            {DAYS_OF_WEEK.map(day => (
                                <Box key={day} flex={1} center>
                                    <Text variant="caption" color="tertiary" weight="bold">
                                        {day}
                                    </Text>
                                </Box>
                            ))}
                        </Box>

                        {/* Calendar Grid */}
                        <Box mb="xl">
                            {calendarData.map((week, wIndex) => (
                                <Box key={wIndex} row mb="sm" style={{ height: 44 }}>
                                    {week.map((day, dIndex) => {
                                        if (day === null) {
                                            return <Box key={`${wIndex}-${dIndex}`} flex={1} />;
                                        }

                                        const selected = isSelected(day);
                                        const today = isToday(day);

                                        return (
                                            <TouchableOpacity
                                                key={`${wIndex}-${dIndex}`}
                                                style={{ flex: 1 }}
                                                onPress={() => handleSelectDay(day)}
                                            >
                                                <Box
                                                    flex={1}
                                                    center
                                                    style={{
                                                        borderRadius: 12,
                                                        backgroundColor: selected
                                                            ? theme.colors.primary
                                                            : today
                                                                ? theme.colors.background
                                                                : 'transparent',
                                                        borderWidth: today && !selected ? 1 : 0,
                                                        borderColor: theme.colors.primary,
                                                    }}
                                                >
                                                    <Text
                                                        weight={selected || today ? 'bold' : 'regular'}
                                                        style={{
                                                            color: selected
                                                                ? theme.colors.surface
                                                                : today
                                                                    ? theme.colors.primary
                                                                    : theme.colors.textBody
                                                        }}
                                                    >
                                                        {day}
                                                    </Text>
                                                </Box>
                                            </TouchableOpacity>
                                        );
                                    })}
                                </Box>
                            ))}
                        </Box>

                        {/* Footer Actions */}
                        <Box row justify="center" gap="md">
                            <TouchableOpacity
                                onPress={onClose}
                                style={[styles.footerButton, { borderColor: theme.colors.border }]}
                            >
                                <Text weight="bold" color="textBody">Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                onPress={handleToday}
                                style={[styles.footerButton, { backgroundColor: theme.colors.primary, borderColor: theme.colors.primary }]}
                            >
                                <Text weight="bold" color="surface">Jump to Today</Text>
                            </TouchableOpacity>
                        </Box>
                    </Box>
                </Box>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    sheet: {
        paddingTop: 12,
        paddingHorizontal: 24,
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
    navButton: {
        width: 40,
        height: 40,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 20,
    },
    footerButton: {
        paddingVertical: 12,
        paddingHorizontal: 24,
        borderRadius: 16,
        borderWidth: 1,
        minWidth: 120,
        alignItems: 'center',
    },
    backdrop: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'transparent',
    },
});
