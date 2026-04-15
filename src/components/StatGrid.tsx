import { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { COLORS, FONTS, SPACING } from '../constants/theme';

interface StatGridProps {
  totalCount: number;
  paidCount: number;
  overdueCount: number;
  upcomingCount: number;
}

const stats = [
  { key: 'total', label: 'Khoan no', icon: '📝', color: COLORS.primary },
  { key: 'paid', label: 'Đã thanh toán', icon: '✅', color: COLORS.paid },
  { key: 'overdue', label: 'Quá hạn', icon: '🚨', color: COLORS.overdue },
  { key: 'upcoming', label: 'Sắp đến hạn', icon: '⏰', color: COLORS.pending },
] as const;

function StatGrid({
  totalCount,
  paidCount,
  overdueCount,
  upcomingCount,
}: StatGridProps) {
  const values = {
    total: totalCount,
    paid: paidCount,
    overdue: overdueCount,
    upcoming: upcomingCount,
  };

  return (
    <View style={styles.grid}>
      {stats.map((item) => (
        <View key={item.key} style={styles.card}>
          <Text style={styles.icon}>{item.icon}</Text>
          <Text style={[styles.value, { color: item.color }]}>{values[item.key]}</Text>
          <Text style={styles.label}>{item.label}</Text>
        </View>
      ))}
    </View>
  );
}

export default memo(StatGrid);

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.md,
    marginBottom: SPACING.lg,
  },
  card: {
    backgroundColor: COLORS.card,
    borderColor: COLORS.border,
    borderRadius: 18,
    borderWidth: 1,
    minWidth: '47%',
    padding: SPACING.md,
  },
  icon: {
    fontSize: 18,
    marginBottom: SPACING.sm,
  },
  value: {
    fontFamily: FONTS.mono,
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 4,
  },
  label: {
    color: COLORS.textSecondary,
    fontSize: 12,
    fontWeight: '600',
  },
});
