import AsyncStorage from '@react-native-async-storage/async-storage';

import { Debt, DebtCategory, DebtStatus } from '../types';

const DEBTS_KEY = 'gemo:debts:v1';
const DEBT_CATEGORIES: DebtCategory[] = ['bank', 'friend', 'credit', 'installment', 'other'];
const DEBT_STATUSES: DebtStatus[] = ['pending', 'overdue', 'paid'];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function asCategory(value: unknown): DebtCategory {
  return DEBT_CATEGORIES.includes(value as DebtCategory) ? (value as DebtCategory) : 'other';
}

function asStatus(value: unknown): DebtStatus {
  return DEBT_STATUSES.includes(value as DebtStatus) ? (value as DebtStatus) : 'pending';
}

function asNumber(value: unknown, fallback = 0): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

function asString(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback;
}

function normalizeDebt(value: unknown): Debt | null {
  if (!isRecord(value)) {
    return null;
  }

  const id = asString(value.id);
  const name = asString(value.name).trim();
  const creditor = asString(value.creditor).trim();
  const dueDate = asString(value.dueDate);
  const createdAt = asString(value.createdAt);

  if (!id || !name || !creditor || !dueDate || !createdAt) {
    return null;
  }

  const total = Math.max(0, asNumber(value.total));
  const paid = Math.min(Math.max(0, asNumber(value.paid)), total);
  const remindDays = Math.max(0, asNumber(value.remindDays, 3));
  const notes = asString(value.notes).trim() || undefined;

  return {
    id,
    name,
    creditor,
    total,
    paid,
    dueDate,
    category: asCategory(value.category),
    status: asStatus(value.status),
    notes,
    remindDays,
    createdAt,
  };
}

export async function loadDebts(): Promise<Debt[]> {
  try {
    const raw = await AsyncStorage.getItem(DEBTS_KEY);

    if (!raw) {
      return [];
    }

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed
      .map(normalizeDebt)
      .filter((debt): debt is Debt => debt !== null);
  } catch (error) {
    console.error('Failed to load debts from storage', error);
    return [];
  }
}

export async function saveDebts(debts: Debt[]): Promise<void> {
  try {
    await AsyncStorage.setItem(DEBTS_KEY, JSON.stringify(debts));
  } catch (error) {
    console.error('Failed to save debts to storage', error);
  }
}
