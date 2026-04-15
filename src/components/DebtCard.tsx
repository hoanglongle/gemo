import { memo } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { COLORS, FONTS, SPACING } from '../constants/theme';
import { Debt } from '../types';
import { calcDaysLeft, getDueDateLabel } from '../utils/dateUtils';
import { formatCurrency, formatDate } from '../utils/formatUtils';

interface DebtCardProps {
  debt: Debt;
  onPay: (debt: Debt) => void;
  onEdit: (debt: Debt) => void;
  onDelete: (id: string) => void;
}

function getStatusColor(status: Debt['status']): string {
  if (status === 'paid') {
    return COLORS.paid;
  }

  if (status === 'overdue') {
    return COLORS.overdue;
  }

  return COLORS.pending;
}

const categoryLabels = {
  bank: 'Vay ngân hàng',
  friend: 'Vay bạn bè',
  credit: 'Thẻ tín dụng',
  installment: 'Trả góp',
  other: 'Khác',
};

function DebtCard({ debt, onPay, onEdit, onDelete }: DebtCardProps) {
  const remaining = Math.max(0, debt.total - debt.paid);
  const progress = debt.total === 0 ? 0 : Math.min(1, debt.paid / debt.total);
  const daysLeft = calcDaysLeft(debt.dueDate);
  const statusColor = getStatusColor(debt.status);

  return (
    <View style={styles.card}>
      <View style={styles.topRow}>
        <Text style={styles.name}>{debt.name}</Text>
        <View style={[styles.badge, { backgroundColor: `${statusColor}22`, borderColor: statusColor }]}>
          <Text style={[styles.badgeText, { color: statusColor }]}>
            {debt.status === 'paid' ? 'Đã trả' : debt.status === 'overdue' ? 'Quá hạn' : 'Chưa trả'}
          </Text>
        </View>
      </View>

      <Text style={styles.meta}>
        {debt.creditor} · {categoryLabels[debt.category]}
      </Text>

      <View style={styles.moneyRow}>
        <View>
          <Text style={styles.moneyLabel}>Còn lại</Text>
          <Text style={styles.remaining}>{formatCurrency(remaining)}</Text>
        </View>
        <View style={styles.dueWrap}>
          <Text style={styles.dateText}>{formatDate(debt.dueDate)}</Text>
          <Text style={[styles.dueText, { color: daysLeft < 0 ? COLORS.overdue : daysLeft <= 7 ? COLORS.pending : COLORS.textSecondary }]}>
            {getDueDateLabel(daysLeft)}
          </Text>
        </View>
      </View>

      <View style={styles.progressTrack}>
        <View
          style={[
            styles.progressFill,
            {
              backgroundColor: debt.status === 'paid' ? COLORS.paid : COLORS.primaryLight,
              width: `${progress * 100}%`,
            },
          ]}
        />
      </View>
      <Text style={styles.progressText}>
        Đã trả {Math.round(progress * 100)}% · {formatCurrency(debt.paid)} / {formatCurrency(debt.total)}
      </Text>

      {debt.notes ? (
        <View style={styles.noteBox}>
          <Text style={styles.noteText}>📝 {debt.notes}</Text>
        </View>
      ) : null}

      <View style={styles.actions}>
        {debt.status !== 'paid' ? (
          <TouchableOpacity style={[styles.button, styles.payButton]} onPress={() => onPay(debt)}>
            <Text style={styles.payButtonText}>Thanh toán</Text>
          </TouchableOpacity>
        ) : null}
        <TouchableOpacity style={[styles.button, styles.editButton]} onPress={() => onEdit(debt)}>
          <Text style={styles.buttonText}>Sửa</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.button, styles.deleteButton]} onPress={() => onDelete(debt.id)}>
          <Text style={styles.buttonText}>Xóa</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

export default memo(DebtCard);

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.card,
    borderColor: COLORS.border,
    borderRadius: 20,
    borderWidth: 1,
    marginBottom: SPACING.md,
    padding: SPACING.md,
  },
  topRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.xs,
  },
  name: {
    color: COLORS.text,
    flex: 1,
    fontSize: 18,
    fontWeight: '700',
    marginRight: SPACING.sm,
  },
  badge: {
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  meta: {
    color: COLORS.textSecondary,
    fontSize: 13,
    marginBottom: SPACING.md,
  },
  moneyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
  },
  moneyLabel: {
    color: COLORS.textMuted,
    fontSize: 12,
    marginBottom: 4,
  },
  remaining: {
    color: COLORS.text,
    fontFamily: FONTS.mono,
    fontSize: 24,
    fontWeight: '700',
  },
  dueWrap: {
    alignItems: 'flex-end',
  },
  dateText: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: '600',
  },
  dueText: {
    fontSize: 12,
    fontWeight: '700',
    marginTop: 4,
  },
  progressTrack: {
    backgroundColor: '#312e81',
    borderRadius: 999,
    height: 8,
    overflow: 'hidden',
  },
  progressFill: {
    borderRadius: 999,
    height: 8,
  },
  progressText: {
    color: COLORS.textSecondary,
    fontSize: 12,
    marginTop: SPACING.xs,
  },
  noteBox: {
    backgroundColor: '#0f172a',
    borderRadius: 14,
    marginTop: SPACING.md,
    padding: SPACING.sm,
  },
  noteText: {
    color: COLORS.textSecondary,
    fontSize: 13,
  },
  actions: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginTop: SPACING.md,
  },
  button: {
    borderRadius: 12,
    flex: 1,
    paddingVertical: 10,
  },
  payButton: {
    backgroundColor: COLORS.paid,
  },
  editButton: {
    backgroundColor: COLORS.primary,
  },
  deleteButton: {
    backgroundColor: '#7f1d1d',
  },
  payButtonText: {
    color: '#052e16',
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'center',
  },
  buttonText: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'center',
  },
});
