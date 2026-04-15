import { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

import { COLORS, FONTS, SPACING } from '../constants/theme';
import { formatCurrency } from '../utils/formatUtils';

interface SummaryCardProps {
  totalDebt: number;
  totalPaid: number;
  totalRemaining: number;
}

function SummaryCard({ totalDebt, totalPaid, totalRemaining }: SummaryCardProps) {
  const progress = totalDebt === 0 ? 0 : Math.min(1, totalPaid / totalDebt);

  return (
    <LinearGradient colors={['#4c1d95', '#1e1b4b']} style={styles.card}>
      <Text style={styles.label}>TỔNG NỢ</Text>
      <Text style={styles.amount}>{formatCurrency(totalDebt)}</Text>

      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
      </View>

      <View style={styles.footer}>
        <Text style={styles.paidText}>Đã trả: {formatCurrency(totalPaid)}</Text>
        <Text style={styles.remainingText}>Còn lại: {formatCurrency(totalRemaining)}</Text>
      </View>
    </LinearGradient>
  );
}

export default memo(SummaryCard);

const styles = StyleSheet.create({
  card: {
    borderColor: '#6d28d9',
    borderRadius: 24,
    borderWidth: 1,
    marginBottom: SPACING.lg,
    padding: SPACING.lg,
  },
  label: {
    color: '#c4b5fd',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 2,
    marginBottom: SPACING.sm,
  },
  amount: {
    color: COLORS.white,
    fontFamily: FONTS.mono,
    fontSize: 32,
    fontWeight: '700',
    marginBottom: SPACING.md,
  },
  progressTrack: {
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderRadius: 999,
    height: 8,
    overflow: 'hidden',
  },
  progressFill: {
    backgroundColor: COLORS.paid,
    borderRadius: 999,
    height: 8,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: SPACING.md,
  },
  paidText: {
    color: '#86efac',
    fontSize: 13,
    fontWeight: '600',
  },
  remainingText: {
    color: '#fca5a5',
    fontSize: 13,
    fontWeight: '600',
  },
});
