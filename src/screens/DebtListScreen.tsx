import { useCallback, useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import AddEditModal from '../components/AddEditModal';
import DebtCard from '../components/DebtCard';
import PaymentModal from '../components/PaymentModal';
import { COLORS, SPACING } from '../constants/theme';
import { useDebt } from '../context/DebtContext';
import { Debt, DebtStatus } from '../types';

type FilterStatus = 'all' | DebtStatus;

const filters: { key: FilterStatus; label: string }[] = [
  { key: 'all', label: 'Tất cả' },
  { key: 'pending', label: 'Chưa trả' },
  { key: 'overdue', label: 'Quá hạn' },
  { key: 'paid', label: 'Đã trả' },
];

export default function DebtListScreen() {
  const { debts, deleteDebt } = useDebt();
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('all');
  const [selectedDebt, setSelectedDebt] = useState<Debt | null>(null);
  const [showAddEdit, setShowAddEdit] = useState(false);
  const [showPayment, setShowPayment] = useState(false);

  const filteredDebts = useMemo(
    () => (filterStatus === 'all' ? debts : debts.filter((debt) => debt.status === filterStatus)),
    [debts, filterStatus],
  );

  const handleDelete = useCallback((id: string) => {
    Alert.alert('Xóa khoản nợ', 'Bạn có chắc muốn xóa khoản nợ này?', [
      { text: 'Huy', style: 'cancel' },
      {
        text: 'Xóa',
        style: 'destructive',
        onPress: () => {
          void deleteDebt(id);
        },
      },
    ]);
  }, [deleteDebt]);

  const handleAdd = useCallback(() => {
    setSelectedDebt(null);
    setShowAddEdit(true);
  }, []);

  const handlePay = useCallback((debt: Debt) => {
    setSelectedDebt(debt);
    setShowPayment(true);
  }, []);

  const handleEdit = useCallback((debt: Debt) => {
    setSelectedDebt(debt);
    setShowAddEdit(true);
  }, []);

  const renderDebtCard = useCallback(
    ({ item }: { item: Debt }) => (
      <DebtCard
        debt={item}
        onPay={handlePay}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />
    ),
    [handleDelete, handleEdit, handlePay],
  );

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <Text style={styles.title}>Danh sách khoản nợ</Text>
        <TouchableOpacity
          style={styles.addButton}
          onPress={handleAdd}
        >
          <Text style={styles.addButtonText}>+</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.filterRow}>
        {filters.map((filter) => (
          <TouchableOpacity
            key={filter.key}
            style={[styles.filterPill, filterStatus === filter.key && styles.filterPillActive]}
            onPress={() => setFilterStatus(filter.key)}
          >
            <Text
              style={[
                styles.filterText,
                filterStatus === filter.key && styles.filterTextActive,
              ]}
            >
              {filter.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        contentContainerStyle={styles.listContent}
        data={filteredDebts}
        keyExtractor={(item) => item.id}
        initialNumToRender={8}
        maxToRenderPerBatch={8}
        windowSize={7}
        removeClippedSubviews
        renderItem={renderDebtCard}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>Không có khoản nợ nào</Text>
          </View>
        }
      />

      <AddEditModal
        visible={showAddEdit}
        onClose={() => setShowAddEdit(false)}
        debtToEdit={selectedDebt}
      />
      <PaymentModal
        visible={showPayment}
        onClose={() => setShowPayment(false)}
        debt={selectedDebt}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: COLORS.bg,
    flex: 1,
    paddingTop: SPACING.md,
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
  },
  title: {
    color: COLORS.text,
    fontSize: 24,
    fontWeight: '700',
  },
  addButton: {
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    borderRadius: 14,
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  addButtonText: {
    color: COLORS.white,
    fontSize: 24,
    fontWeight: '500',
    lineHeight: 26,
  },
  filterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.md,
  },
  filterPill: {
    backgroundColor: '#1e293b',
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  filterPillActive: {
    backgroundColor: COLORS.primary,
  },
  filterText: {
    color: COLORS.textSecondary,
    fontSize: 13,
    fontWeight: '600',
  },
  filterTextActive: {
    color: COLORS.white,
  },
  listContent: {
    padding: SPACING.md,
    paddingBottom: 120,
  },
  emptyState: {
    alignItems: 'center',
    paddingTop: 80,
  },
  emptyText: {
    color: COLORS.textMuted,
    fontSize: 15,
  },
});
