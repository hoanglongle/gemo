import dayjs from 'dayjs';
import 'dayjs/locale/vi';

dayjs.locale('vi');

const currencyFormatter = new Intl.NumberFormat('vi-VN');

export function formatCurrency(amount: number): string {
  return `${currencyFormatter.format(Math.max(0, Math.round(amount)))}đ`;
}

export function parseCurrencyInput(value: string): number {
  return Number(value.replace(/[.,\s]/g, ''));
}

export function formatDate(dateStr: string): string {
  return dayjs(dateStr).isValid() ? dayjs(dateStr).format('DD/MM/YYYY') : '--/--/----';
}

export function formatShortDate(dateStr: string): string {
  return dayjs(dateStr).isValid() ? dayjs(dateStr).format('DD MMM') : '-- ---';
}
