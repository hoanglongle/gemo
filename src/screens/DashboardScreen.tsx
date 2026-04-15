import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

import AddEditModal from '../components/AddEditModal';
import CategoryBar from '../components/CategoryBar';
import NotificationBar from '../components/NotificationBar';
import StatGrid from '../components/StatGrid';
import SummaryCard from '../components/SummaryCard';
import { COLORS, SPACING } from '../constants/theme';
import { useDebt } from '../context/DebtContext';

export default function DashboardScreen() {
  const {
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
  } = useDebt();
  const [showAddModal, setShowAddModal] = useState(false);

  useEffect(() => {
    if (!isLoading && debts.length === 0) {
      setShowAddModal(true);
    }
  }, [debts.length, isLoading]);

  if (isLoading) {
    return (
      <View style={styles.loadingWrap}>
        <ActivityIndicator size="large" color={COLORS.primaryLight} />
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <LinearGradient colors={['#1a0533', '#0f0f1a']} style={styles.header}>
          <View>
            <Text style={styles.eyebrow}>QUẢN LÝ NỢ</Text>
            <Text style={styles.title}>Tài chính</Text>
          </View>
          <TouchableOpacity style={styles.addButton} onPress={() => setShowAddModal(true)}>
            <Text style={styles.addButtonText}>+</Text>
          </TouchableOpacity>
        </LinearGradient>

        <NotificationBar notifications={notifications} />

        <SummaryCard
          totalDebt={totalDebt}
          totalPaid={totalPaid}
          totalRemaining={totalRemaining}
        />

        <StatGrid
          totalCount={debts.length}
          paidCount={paidCount}
          overdueCount={overdueCount}
          upcomingCount={upcomingCount}
        />

        <CategoryBar categoryBreakdown={categoryBreakdown} />

        {debts.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>Chưa có khoản nợ nào</Text>
            <Text style={styles.emptyText}>
              Thêm khoản nợ đầu tiên để bắt đầu theo dõi lịch trả và nhắc hạn.
            </Text>
            <TouchableOpacity style={styles.emptyButton} onPress={() => setShowAddModal(true)}>
              <Text style={styles.emptyButtonText}>Thêm khoản nợ đầu tiên</Text>
            </TouchableOpacity>
          </View>
        ) : null}
      </ScrollView>

      <AddEditModal visible={showAddModal} onClose={() => setShowAddModal(false)} />
    </View>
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
  loadingWrap: {
    alignItems: 'center',
    backgroundColor: COLORS.bg,
    flex: 1,
    justifyContent: 'center',
  },
  header: {
    alignItems: 'flex-start',
    borderRadius: 28,
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.lg,
    padding: SPACING.lg,
  },
  eyebrow: {
    color: '#c4b5fd',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 2,
    marginBottom: SPACING.xs,
  },
  title: {
    color: COLORS.white,
    fontSize: 30,
    fontWeight: '700',
  },
  addButton: {
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    borderRadius: 14,
    height: 52,
    justifyContent: 'center',
    width: 52,
  },
  addButtonText: {
    color: COLORS.white,
    fontSize: 28,
    fontWeight: '500',
    lineHeight: 30,
  },
  emptyState: {
    alignItems: 'flex-start',
    backgroundColor: COLORS.card,
    borderColor: COLORS.border,
    borderRadius: 20,
    borderWidth: 1,
    padding: SPACING.lg,
  },
  emptyTitle: {
    color: COLORS.text,
    fontSize: 18,
    fontWeight: '700',
    marginBottom: SPACING.xs,
  },
  emptyText: {
    color: COLORS.textSecondary,
    fontSize: 14,
    lineHeight: 20,
    marginBottom: SPACING.md,
  },
  emptyButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  emptyButtonText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '700',
  },
});
