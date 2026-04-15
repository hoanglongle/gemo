import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import AddEditModal from '../components/AddEditModal';
import { COLORS, FONTS, SPACING } from '../constants/theme';
import { useDebt } from '../context/DebtContext';
import { calcDaysLeft, getDueDateLabel } from '../utils/dateUtils';
import { formatCurrency, formatShortDate } from '../utils/formatUtils';

export default function ScheduleScreen() {
  const { debts } = useDebt();
  const [showAddModal, setShowAddModal] = useState(false);

  const { pending, paid } = useMemo(() => {
    const nextPending = [];
    const nextPaid = [];

    for (const debt of debts) {
      if (debt.status === 'paid') {
        nextPaid.push(debt);
      } else {
        nextPending.push(debt);
      }
    }

    nextPending.sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());

    return {
      pending: nextPending,
      paid: nextPaid,
    };
  }, [debts]);

  if (debts.length === 0) {
    return (
      <>
        <View style={styles.emptyWrap}>
          <Text style={styles.emptyIcon}>🗓️</Text>
          <Text style={styles.emptyText}>Chưa có khoản nợ nào</Text>
          <TouchableOpacity style={styles.addButton} onPress={() => setShowAddModal(true)}>
            <Text style={styles.addButtonText}>Thêm khoản nợ</Text>
          </TouchableOpacity>
        </View>
        <AddEditModal visible={showAddModal} onClose={() => setShowAddModal(false)} />
      </>
    );
  }

  return (
    <>
      <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
        <View style={styles.headerRow}>
          <Text style={styles.header}>Cần thanh toán</Text>
          <TouchableOpacity style={styles.iconButton} onPress={() => setShowAddModal(true)}>
            <Text style={styles.iconButtonText}>+</Text>
          </TouchableOpacity>
        </View>

        {pending.map((debt) => {
          const daysLeft = calcDaysLeft(debt.dueDate);
          const remaining = Math.max(0, debt.total - debt.paid);
          const dateColor =
            daysLeft < 0 ? '#7f1d1d' : daysLeft <= 3 ? '#854d0e' : '#334155';
          const [day, month] = formatShortDate(debt.dueDate).split(' ');

          return (
            <View key={debt.id} style={styles.item}>
              <View style={[styles.dateBox, { backgroundColor: dateColor }]}>
                <Text style={styles.dateNumber}>{day}</Text>
                <Text style={styles.dateMonth}>{month}</Text>
              </View>

              <View style={styles.info}>
                <Text style={styles.name}>{debt.name}</Text>
                <Text style={styles.creditor}>{debt.creditor}</Text>
                <Text
                  style={[
                    styles.label,
                    {
                      color:
                        daysLeft < 0
                          ? COLORS.overdue
                          : daysLeft <= 3
                            ? COLORS.pending
                            : COLORS.textMuted,
                    },
                  ]}
                >
                  {getDueDateLabel(daysLeft)}
                </Text>
              </View>

              <View style={styles.amountWrap}>
                <Text style={styles.amount}>{formatCurrency(remaining)}</Text>
                <Text style={styles.amountLabel}>còn lại</Text>
              </View>
            </View>
          );
        })}

        {paid.length > 0 ? (
          <>
            <Text style={styles.completeHeader}>✅ Đã hoàn tất</Text>
            {paid.map((debt) => (
              <View key={debt.id} style={styles.paidItem}>
                <Text style={styles.paidName}>{debt.name}</Text>
                <Text style={styles.paidMeta}>
                  {debt.creditor} · {formatCurrency(debt.total)}
                </Text>
              </View>
            ))}
          </>
        ) : null}
      </ScrollView>

      <AddEditModal visible={showAddModal} onClose={() => setShowAddModal(false)} />
    </>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: COLORS.bg,
    flex: 1,
  },
  content: {
    padding: SPACING.md,
    paddingBottom: 120,
  },
  emptyWrap: {
    alignItems: 'center',
    backgroundColor: COLORS.bg,
    flex: 1,
    justifyContent: 'center',
  },
  emptyIcon: {
    fontSize: 40,
    marginBottom: SPACING.md,
  },
  emptyText: {
    color: COLORS.textMuted,
    fontSize: 16,
    marginBottom: SPACING.md,
  },
  addButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  addButtonText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '700',
  },
  headerRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
  },
  header: {
    color: COLORS.text,
    fontSize: 24,
    fontWeight: '700',
  },
  iconButton: {
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    borderRadius: 14,
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  iconButtonText: {
    color: COLORS.white,
    fontSize: 24,
    fontWeight: '500',
    lineHeight: 26,
  },
  item: {
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderColor: COLORS.border,
    borderRadius: 18,
    borderWidth: 1,
    flexDirection: 'row',
    marginBottom: SPACING.md,
    padding: SPACING.md,
  },
  dateBox: {
    alignItems: 'center',
    borderRadius: 14,
    marginRight: SPACING.md,
    minWidth: 72,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.sm,
  },
  dateNumber: {
    color: COLORS.white,
    fontFamily: FONTS.mono,
    fontSize: 22,
    fontWeight: '700',
  },
  dateMonth: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  info: {
    flex: 1,
  },
  name: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 2,
  },
  creditor: {
    color: COLORS.textSecondary,
    fontSize: 13,
    marginBottom: 6,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
  },
  amountWrap: {
    alignItems: 'flex-end',
  },
  amount: {
    color: COLORS.text,
    fontFamily: FONTS.mono,
    fontSize: 16,
    fontWeight: '700',
  },
  amountLabel: {
    color: COLORS.textMuted,
    fontSize: 11,
    marginTop: 4,
  },
  completeHeader: {
    color: '#86efac',
    fontSize: 18,
    fontWeight: '700',
    marginBottom: SPACING.md,
    marginTop: SPACING.md,
  },
  paidItem: {
    backgroundColor: COLORS.card,
    borderColor: COLORS.border,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: SPACING.sm,
    opacity: 0.65,
    padding: SPACING.md,
  },
  paidName: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '700',
    textDecorationLine: 'line-through',
  },
  paidMeta: {
    color: COLORS.textSecondary,
    fontSize: 12,
    marginTop: 4,
  },
});
