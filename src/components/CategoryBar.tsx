import { memo, useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

import { COLORS, SPACING } from '../constants/theme';
import { DebtCategory } from '../types';
import { formatCurrency } from '../utils/formatUtils';

interface CategoryBarProps {
  categoryBreakdown: Record<DebtCategory, number>;
}

const categoryLabels: Record<DebtCategory, string> = {
  bank: 'Vay ngân hàng',
  friend: 'Vay bạn bè',
  credit: 'Thẻ tín dụng',
  installment: 'Trả góp',
  other: 'Khác',
};

function CategoryBar({ categoryBreakdown }: CategoryBarProps) {
  const { entries, total } = useMemo(() => {
    const nextEntries = (Object.entries(categoryBreakdown) as [DebtCategory, number][])
      .filter(([, value]) => value > 0);

    return {
      entries: nextEntries,
      total: nextEntries.reduce((sum, [, value]) => sum + value, 0),
    };
  }, [categoryBreakdown]);

  return (
    <View style={styles.card}>
      <Text style={styles.title}>Theo danh mục</Text>

      {entries.length === 0 ? (
        <Text style={styles.empty}>Chưa có nợ còn lại theo danh mục.</Text>
      ) : (
        entries.map(([category, value]) => {
          const percent = total === 0 ? 0 : Math.round((value / total) * 100);

          return (
            <View key={category} style={styles.item}>
              <View style={styles.headerRow}>
                <Text style={styles.label}>{categoryLabels[category]}</Text>
                <Text style={styles.meta}>{percent}% · {formatCurrency(value)}</Text>
              </View>
              <View style={styles.track}>
                <LinearGradient
                  colors={['#7c3aed', '#a855f7']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={[styles.fill, { width: `${percent}%` }]}
                />
              </View>
            </View>
          );
        })
      )}
    </View>
  );
}

export default memo(CategoryBar);

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.card,
    borderColor: COLORS.border,
    borderRadius: 18,
    borderWidth: 1,
    padding: SPACING.md,
  },
  title: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: '700',
    marginBottom: SPACING.md,
  },
  empty: {
    color: COLORS.textMuted,
    fontSize: 13,
  },
  item: {
    marginBottom: SPACING.md,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.xs,
  },
  label: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: '600',
  },
  meta: {
    color: COLORS.textSecondary,
    fontSize: 12,
  },
  track: {
    backgroundColor: '#312e81',
    borderRadius: 999,
    height: 8,
    overflow: 'hidden',
  },
  fill: {
    borderRadius: 999,
    height: 8,
  },
});
