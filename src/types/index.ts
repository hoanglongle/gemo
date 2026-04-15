export type DebtCategory = 'bank' | 'friend' | 'credit' | 'installment' | 'other';

export type DebtStatus = 'pending' | 'overdue' | 'paid';

export interface Debt {
  id: string;
  name: string;
  creditor: string;
  total: number;
  paid: number;
  dueDate: string;
  category: DebtCategory;
  status: DebtStatus;
  notes?: string;
  remindDays: number;
  createdAt: string;
}

export interface NotificationInfo {
  id: string;
  debtId: string;
  message: string;
  type: 'overdue' | 'warning' | 'info';
}

export interface DebtInput {
  name: string;
  creditor: string;
  total: number;
  paid: number;
  dueDate: string;
  category: DebtCategory;
  notes?: string;
  remindDays: number;
}

export type RootTabParamList = {
  Dashboard: undefined;
  Debts: undefined;
  Schedule: undefined;
};
