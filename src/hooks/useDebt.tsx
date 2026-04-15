import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import uuid from 'react-native-uuid';

import { Debt, DebtCategory, DebtInput, NotificationInfo } from '../types';
import { requestPermissions, rescheduleAll } from '../services/notificationService';
import { loadDebts, saveDebts } from '../services/storageService';
import { calcDaysLeft, calcStatus } from '../utils/dateUtils';

interface DebtContextValue {
  debts: Debt[];
  isLoading: boolean;
  notifications: NotificationInfo[];
  totalDebt: number;
  totalPaid: number;
  totalRemaining: number;
  paidCount: number;
  overdueCount: number;
  upcomingCount: number;
  categoryBreakdown: Record<DebtCategory, number>;
  addDebt: (data: DebtInput) => Promise<void>;
  updateDebt: (id: string, data: Partial<DebtInput>) => Promise<void>;
  deleteDebt: (id: string) => Promise<void>;
  recordPayment: (id: string, amount: number) => Promise<void>;
}

const DebtContext = createContext<DebtContextValue | undefined>(undefined);

const initialCategoryBreakdown: Record<DebtCategory, number> = {
  bank: 0,
  friend: 0,
  credit: 0,
  installment: 0,
  other: 0,
};

function buildNotifications(debts: Debt[]): NotificationInfo[] {
  return debts
    .filter((debt) => debt.status !== 'paid')
    .flatMap<NotificationInfo>((debt) => {
      const daysLeft = calcDaysLeft(debt.dueDate);

      if (daysLeft < 0) {
        return [
          {
            id: `${debt.id}-overdue`,
            debtId: debt.id,
            message: `${debt.name} đã quá hạn ${Math.abs(daysLeft)} ngày.`,
            type: 'overdue',
          },
        ];
      }

      if (daysLeft <= debt.remindDays) {
        return [
          {
            id: `${debt.id}-warning`,
            debtId: debt.id,
            message:
              daysLeft === 0
                ? `${debt.name} đến hạn hôm nay.`
                : `${debt.name} sẽ đến hạn sau ${daysLeft} ngày.`,
            type: 'warning',
          },
        ];
      }

      return [];
    });
}

export function DebtProvider({ children }: { children: ReactNode }) {
  const [debts, setDebts] = useState<Debt[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    const bootstrap = async () => {
      const storedDebts = await loadDebts();

      if (!mounted) {
        return;
      }

      const normalized = storedDebts.map((debt) => ({
        ...debt,
        status: calcStatus(debt.paid, debt.total, debt.dueDate),
      }));

      setDebts(normalized);
      setIsLoading(false);
      await requestPermissions();
    };

    void bootstrap();

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (isLoading) {
      return;
    }

    void saveDebts(debts);
    void rescheduleAll(debts);
  }, [debts, isLoading]);

  const notifications = useMemo(() => buildNotifications(debts), [debts]);

  const {
    totalDebt,
    totalPaid,
    totalRemaining,
    paidCount,
    overdueCount,
    upcomingCount,
    categoryBreakdown,
  } = useMemo(() => {
    const nextCategoryBreakdown: Record<DebtCategory, number> = { ...initialCategoryBreakdown };
    let nextTotalDebt = 0;
    let nextTotalPaid = 0;
    let nextPaidCount = 0;
    let nextOverdueCount = 0;
    let nextUpcomingCount = 0;

    for (const debt of debts) {
      nextTotalDebt += debt.total;
      nextTotalPaid += debt.paid;

      if (debt.status === 'paid') {
        nextPaidCount += 1;
        continue;
      }

      if (debt.status === 'overdue') {
        nextOverdueCount += 1;
      }

      const daysLeft = calcDaysLeft(debt.dueDate);
      if (debt.status === 'pending' && daysLeft <= 7) {
        nextUpcomingCount += 1;
      }

      nextCategoryBreakdown[debt.category] += Math.max(0, debt.total - debt.paid);
    }

    return {
      totalDebt: nextTotalDebt,
      totalPaid: nextTotalPaid,
      totalRemaining: Math.max(0, nextTotalDebt - nextTotalPaid),
      paidCount: nextPaidCount,
      overdueCount: nextOverdueCount,
      upcomingCount: nextUpcomingCount,
      categoryBreakdown: nextCategoryBreakdown,
    };
  }, [debts]);

  const addDebt = useCallback(async (data: DebtInput): Promise<void> => {
    try {
      const total = Math.max(0, data.total);
      const paid = Math.min(Math.max(0, data.paid), total);
      const newDebt: Debt = {
        ...data,
        id: String(uuid.v4()),
        total,
        paid,
        status: calcStatus(paid, total, data.dueDate),
        createdAt: new Date().toISOString(),
      };

      setDebts((current) => [...current, newDebt]);
    } catch (error) {
      console.error('Failed to add debt', error);
    }
  }, []);

  const updateDebt = useCallback(async (id: string, data: Partial<DebtInput>): Promise<void> => {
    try {
      setDebts((current) =>
        current.map((debt) => {
          if (debt.id !== id) {
            return debt;
          }

          const total = Math.max(0, data.total ?? debt.total);
          const nextPaid = Math.min(Math.max(0, data.paid ?? debt.paid), total);
          const dueDate = data.dueDate ?? debt.dueDate;
          const remindDays = Math.max(0, data.remindDays ?? debt.remindDays);

          return {
            ...debt,
            ...data,
            total,
            paid: nextPaid,
            dueDate,
            remindDays,
            status: calcStatus(nextPaid, total, dueDate),
          };
        }),
      );
    } catch (error) {
      console.error('Failed to update debt', error);
    }
  }, []);

  const deleteDebt = useCallback(async (id: string): Promise<void> => {
    try {
      setDebts((current) => current.filter((debt) => debt.id !== id));
    } catch (error) {
      console.error('Failed to delete debt', error);
    }
  }, []);

  const recordPayment = useCallback(async (id: string, amount: number): Promise<void> => {
    try {
      const normalizedAmount = Number.isFinite(amount) ? Math.max(0, amount) : 0;

      if (normalizedAmount <= 0) {
        return;
      }

      setDebts((current) =>
        current.map((debt) => {
          if (debt.id !== id) {
            return debt;
          }

          const paid = Math.min(debt.paid + normalizedAmount, debt.total);

          return {
            ...debt,
            paid,
            status: calcStatus(paid, debt.total, debt.dueDate),
          };
        }),
      );
    } catch (error) {
      console.error('Failed to record payment', error);
    }
  }, []);

  const value = useMemo<DebtContextValue>(() => ({
    debts,
    isLoading,
    notifications,
    totalDebt,
    totalPaid,
    totalRemaining,
    paidCount,
    overdueCount,
    upcomingCount,
    categoryBreakdown,
    addDebt,
    updateDebt,
    deleteDebt,
    recordPayment,
  }), [
    debts,
    isLoading,
    notifications,
    totalDebt,
    totalPaid,
    totalRemaining,
    paidCount,
    overdueCount,
    upcomingCount,
    categoryBreakdown,
    addDebt,
    updateDebt,
    deleteDebt,
    recordPayment,
  ]);

  return <DebtContext.Provider value={value}>{children}</DebtContext.Provider>;
}

export function useDebt(): DebtContextValue {
  const context = useContext(DebtContext);

  if (!context) {
    throw new Error('useDebt must be used within a DebtProvider');
  }

  return context;
}
