import dayjs from 'dayjs';
import customParseFormat from 'dayjs/plugin/customParseFormat';
import 'dayjs/locale/vi';

import { DebtStatus } from '../types';

dayjs.extend(customParseFormat);
dayjs.locale('vi');

export function parseInputDate(value: string): string | null {
  const normalized = value.trim();
  const parsed = dayjs(normalized, ['DD/MM/YYYY', 'D/M/YYYY', 'YYYY-MM-DD'], true);

  if (!parsed.isValid()) {
    return null;
  }

  return parsed.startOf('day').toISOString();
}

export function calcDaysLeft(dueDate: string): number {
  const target = dayjs(dueDate).startOf('day').valueOf();
  const today = dayjs().startOf('day').valueOf();

  return Math.ceil((target - today) / 86400000);
}

export function calcStatus(paid: number, total: number, dueDate: string): DebtStatus {
  if (paid >= total) {
    return 'paid';
  }

  return calcDaysLeft(dueDate) < 0 ? 'overdue' : 'pending';
}

export function getDueDateLabel(daysLeft: number): string {
  if (daysLeft < 0) {
    return `Quá hạn ${Math.abs(daysLeft)} ngày`;
  }

  if (daysLeft === 0) {
    return 'Hôm nay!';
  }

  return `Còn ${daysLeft} ngày`;
}
