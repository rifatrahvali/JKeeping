import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { AppState, type AppStateStatus } from 'react-native';

import { SystemClock } from '@/domain/clock';
import type {
  Clock,
  CreateGoalInput,
  DayKey,
  GoalService,
  GoalWithStats,
  Topic,
  UpdateGoalInput,
} from '@/domain/types';

export interface GoalsProviderProps {
  children: ReactNode;
  service: GoalService;
  clock?: Clock;
}

export interface GoalsContextValue {
  activeGoals: GoalWithStats[];
  completedGoals: GoalWithStats[];
  topics: Topic[];
  todayKey: DayKey;
  isLoading: boolean;
  error: string | null;
  clearError: () => void;
  refresh: () => Promise<void>;
  toggleCheckin: (goalId: string, dayKey: DayKey) => Promise<GoalWithStats>;
  createGoal: (input: CreateGoalInput) => Promise<GoalWithStats>;
  updateGoal: (goalId: string, input: UpdateGoalInput) => Promise<GoalWithStats>;
  completeGoal: (goalId: string) => Promise<GoalWithStats>;
  reopenGoal: (goalId: string) => Promise<GoalWithStats>;
  restartGoal: (completedGoalId: string) => Promise<GoalWithStats>;
  deleteGoal: (goalId: string) => Promise<void>;
  createTopic: (name: string) => Promise<Topic>;
  getGoalById: (goalId: string) => GoalWithStats | null;
}

const DEFAULT_CLOCK = new SystemClock();

const GoalsContext = createContext<GoalsContextValue | null>(null);

function getErrorMessage(error: unknown): string {
  if (error instanceof Error && error.message.trim().length > 0) {
    return error.message;
  }
  return 'Beklenmeyen bir hata oluştu.';
}

export function GoalsProvider({
  children,
  service,
  clock = DEFAULT_CLOCK,
}: GoalsProviderProps) {
  const [activeGoals, setActiveGoals] = useState<GoalWithStats[]>([]);
  const [completedGoals, setCompletedGoals] = useState<GoalWithStats[]>([]);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [todayKey, setTodayKey] = useState<DayKey>(() => clock.todayKey());
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const loadSeqRef = useRef(0);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const loadAll = useCallback(async () => {
    const seq = loadSeqRef.current + 1;
    loadSeqRef.current = seq;

    try {
      const [nextActive, nextCompleted, nextTopics] = await Promise.all([
        service.listActiveGoals(),
        service.listCompletedGoals(),
        service.listTopics(),
      ]);

      if (!isMountedRef.current || loadSeqRef.current !== seq) {
        return;
      }

      setActiveGoals(nextActive);
      setCompletedGoals(nextCompleted);
      setTopics(nextTopics);
      setTodayKey(clock.todayKey());
      setError(null);
    } catch (err) {
      if (!isMountedRef.current || loadSeqRef.current !== seq) {
        return;
      }
      setError(getErrorMessage(err));
    } finally {
      if (isMountedRef.current && loadSeqRef.current === seq) {
        setIsLoading(false);
      }
    }
  }, [clock, service]);

  useEffect(() => {
    let cancelled = false;

    const loadInitial = async () => {
      const seq = loadSeqRef.current + 1;
      loadSeqRef.current = seq;

      try {
        const [nextActive, nextCompleted, nextTopics] = await Promise.all([
          service.listActiveGoals(),
          service.listCompletedGoals(),
          service.listTopics(),
        ]);

        if (cancelled || !isMountedRef.current || loadSeqRef.current !== seq) {
          return;
        }

        setActiveGoals(nextActive);
        setCompletedGoals(nextCompleted);
        setTopics(nextTopics);
        setTodayKey(clock.todayKey());
        setError(null);
      } catch (err) {
        if (cancelled || !isMountedRef.current || loadSeqRef.current !== seq) {
          return;
        }
        setError(getErrorMessage(err));
      } finally {
        if (!cancelled && isMountedRef.current && loadSeqRef.current === seq) {
          setIsLoading(false);
        }
      }
    };

    void loadInitial();

    return () => {
      cancelled = true;
    };
  }, [clock, service]);

  useEffect(() => {
    const subscription = AppState.addEventListener(
      'change',
      (nextState: AppStateStatus) => {
        if (nextState === 'active') {
          void loadAll();
        }
      }
    );

    return () => {
      subscription.remove();
    };
  }, [loadAll]);

  const refresh = useCallback(async () => {
    await loadAll();
  }, [loadAll]);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const toggleCheckin = useCallback(
    async (goalId: string, dayKey: DayKey) => {
      try {
        const updated = await service.toggleCheckin(goalId, dayKey);
        await loadAll();
        return updated;
      } catch (err) {
        if (isMountedRef.current) {
          setError(getErrorMessage(err));
        }
        throw err;
      }
    },
    [loadAll, service]
  );

  const createGoal = useCallback(
    async (input: CreateGoalInput) => {
      try {
        const created = await service.createGoal(input);
        await loadAll();
        return created;
      } catch (err) {
        if (isMountedRef.current) {
          setError(getErrorMessage(err));
        }
        throw err;
      }
    },
    [loadAll, service]
  );

  const updateGoal = useCallback(
    async (goalId: string, input: UpdateGoalInput) => {
      try {
        const updated = await service.updateGoal(goalId, input);
        await loadAll();
        return updated;
      } catch (err) {
        if (isMountedRef.current) {
          setError(getErrorMessage(err));
        }
        throw err;
      }
    },
    [loadAll, service]
  );

  const completeGoal = useCallback(
    async (goalId: string) => {
      try {
        const updated = await service.completeGoal(goalId);
        await loadAll();
        return updated;
      } catch (err) {
        if (isMountedRef.current) {
          setError(getErrorMessage(err));
        }
        throw err;
      }
    },
    [loadAll, service]
  );

  const reopenGoal = useCallback(
    async (goalId: string) => {
      try {
        const updated = await service.reopenGoal(goalId);
        await loadAll();
        return updated;
      } catch (err) {
        if (isMountedRef.current) {
          setError(getErrorMessage(err));
        }
        throw err;
      }
    },
    [loadAll, service]
  );

  const restartGoal = useCallback(
    async (completedGoalId: string) => {
      try {
        const created = await service.restartGoal(completedGoalId);
        await loadAll();
        return created;
      } catch (err) {
        if (isMountedRef.current) {
          setError(getErrorMessage(err));
        }
        throw err;
      }
    },
    [loadAll, service]
  );

  const deleteGoal = useCallback(
    async (goalId: string) => {
      try {
        await service.deleteGoal(goalId);
        await loadAll();
      } catch (err) {
        if (isMountedRef.current) {
          setError(getErrorMessage(err));
        }
        throw err;
      }
    },
    [loadAll, service]
  );

  const createTopic = useCallback(
    async (name: string) => {
      try {
        const topic = await service.createTopic(name);
        await loadAll();
        return topic;
      } catch (err) {
        if (isMountedRef.current) {
          setError(getErrorMessage(err));
        }
        throw err;
      }
    },
    [loadAll, service]
  );

  const goalsById = useMemo(() => {
    const map = new Map<string, GoalWithStats>();
    for (const goal of activeGoals) {
      map.set(goal.id, goal);
    }
    for (const goal of completedGoals) {
      map.set(goal.id, goal);
    }
    return map;
  }, [activeGoals, completedGoals]);

  const getGoalById = useCallback(
    (goalId: string): GoalWithStats | null => goalsById.get(goalId) ?? null,
    [goalsById]
  );

  const value = useMemo<GoalsContextValue>(
    () => ({
      activeGoals,
      completedGoals,
      topics,
      todayKey,
      isLoading,
      error,
      clearError,
      refresh,
      toggleCheckin,
      createGoal,
      updateGoal,
      completeGoal,
      reopenGoal,
      restartGoal,
      deleteGoal,
      createTopic,
      getGoalById,
    }),
    [
      activeGoals,
      completedGoals,
      topics,
      todayKey,
      isLoading,
      error,
      clearError,
      refresh,
      toggleCheckin,
      createGoal,
      updateGoal,
      completeGoal,
      reopenGoal,
      restartGoal,
      deleteGoal,
      createTopic,
      getGoalById,
    ]
  );

  return (
    <GoalsContext.Provider value={value}>{children}</GoalsContext.Provider>
  );
}

export function useGoals(): GoalsContextValue {
  const context = useContext(GoalsContext);
  if (!context) {
    throw new Error('useGoals must be used within a GoalsProvider');
  }
  return context;
}
