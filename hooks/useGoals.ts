 /**
 * useGoals Hook
 * 
 * React hook for goal operations with local-first data access.
 * Automatically handles sync and provides computed progress.
 * Mirrors useLoans.ts pattern.
 */

import { database } from '@/services/database';
import { goalService } from '@/services/goalService';
import { syncManager } from '@/services/syncManager';
import {
    CreateGoalInput,
    Goal,
    GoalAllocation,
    GoalsSummary,
    GoalWithProgress,
    UpdateGoalInput,
} from '@/types/goal';
import { useCallback, useEffect, useState } from 'react';

export function useGoals() {
    const [goals, setGoals] = useState<GoalWithProgress[]>([]);
    const [summary, setSummary] = useState<GoalsSummary | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isDbReady, setIsDbReady] = useState(false);

    /**
     * Load goals from local database
     */
    const loadGoals = useCallback(async () => {
        try {
            setIsLoading(true);
            const data = await goalService.getGoals();
            setGoals(data);

            const goalsSummary = await goalService.getGoalsSummary();
            setSummary(goalsSummary);
        } catch (error) {
            console.error('Failed to load goals:', error);
        } finally {
            setIsLoading(false);
        }
    }, []);

    /**
     * Initialize database and load goals
     */
    useEffect(() => {
        const init = async () => {
            try {
                await database.waitForReady();
                setIsDbReady(true);
                await loadGoals();
            } catch (error) {
                console.error('Failed to initialize database for goals:', error);
                setIsLoading(false);
            }
        };

        init();
    }, [loadGoals]);

    /**
     * Auto-refresh on Sync changes
     */
    useEffect(() => {
        const unsubscribe = syncManager.addListener(() => {
            console.log('useGoals: Sync complete, reloading data...');
            loadGoals();
        });
        return unsubscribe;
    }, [loadGoals]);

    /**
     * Create a new goal
     */
    const createGoal = async (input: CreateGoalInput): Promise<Goal> => {
        if (!isDbReady) throw new Error('Database not ready yet');

        try {
            const newGoal = await goalService.createGoal(input);
            await loadGoals();
            return newGoal;
        } catch (error) {
            console.error('Failed to create goal:', error);
            throw error;
        }
    };

    /**
     * Update an existing goal
     */
    const updateGoal = async (id: string, input: UpdateGoalInput): Promise<void> => {
        if (!isDbReady) throw new Error('Database not ready yet');

        try {
            await goalService.updateGoal(id, input);
            await loadGoals();
        } catch (error) {
            console.error('Failed to update goal:', error);
            throw error;
        }
    };

    /**
     * Delete a goal
     */
    const deleteGoal = async (id: string): Promise<void> => {
        if (!isDbReady) throw new Error('Database not ready yet');

        try {
            await goalService.deleteGoal(id);
            await loadGoals();
        } catch (error) {
            console.error('Failed to delete goal:', error);
            throw error;
        }
    };

    /**
     * Archive a goal
     */
    const archiveGoal = async (id: string): Promise<void> => {
        if (!isDbReady) throw new Error('Database not ready yet');

        try {
            await goalService.archiveGoal(id);
            await loadGoals();
        } catch (error) {
            console.error('Failed to archive goal:', error);
            throw error;
        }
    };

    /**
     * Complete a goal
     */
    const completeGoal = async (id: string): Promise<void> => {
        if (!isDbReady) throw new Error('Database not ready yet');

        try {
            await goalService.completeGoal(id);
            await loadGoals();
        } catch (error) {
            console.error('Failed to complete goal:', error);
            throw error;
        }
    };

    /**
     * Set allocation for a savings goal
     */
    const setAllocation = async (goalId: string, accountId: string, amount: number): Promise<GoalAllocation> => {
        if (!isDbReady) throw new Error('Database not ready yet');

        try {
            const allocation = await goalService.setAllocation(goalId, accountId, amount);
            await loadGoals();
            return allocation;
        } catch (error) {
            console.error('Failed to set allocation:', error);
            throw error;
        }
    };

    /**
     * Refresh goals manually
     */
    const refresh = async (): Promise<void> => {
        await loadGoals();
    };

    return {
        goals,
        summary,
        isLoading,
        createGoal,
        updateGoal,
        deleteGoal,
        archiveGoal,
        completeGoal,
        setAllocation,
        refresh,
    };
}
