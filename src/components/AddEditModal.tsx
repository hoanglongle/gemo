import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import { COLORS, SPACING } from '../constants/theme';
import { useDebt } from '../context/DebtContext';
import { Debt, DebtCategory } from '../types';
import { parseInputDate } from '../utils/dateUtils';
import { formatDate, parseCurrencyInput } from '../utils/formatUtils';

interface AddEditModalProps {
  visible: boolean;
  onClose: () => void;
  debtToEdit?: Debt | null;
}

const categories: { key: DebtCategory; label: string }[] = [
  { key: 'bank', label: 'Vay ngân hàng' },
  { key: 'friend', label: 'Vay bạn bè' },
  { key: 'credit', label: 'Thẻ tín dụng' },
  { key: 'installment', label: 'Trả góp' },
  { key: 'other', label: 'Khác' },
];

interface FormState {
  name: string;
  creditor: string;
  total: string;
  paid: string;
  dueDate: string;
  remindDays: string;
  category: DebtCategory;
  notes: string;
}

const emptyForm: FormState = {
  name: '',
  creditor: '',
  total: '',
  paid: '0',
  dueDate: '',
  remindDays: '3',
  category: 'bank',
  notes: '',
};

export default function AddEditModal({ visible, onClose, debtToEdit = null }: AddEditModalProps) {
  const { addDebt, updateDebt } = useDebt();
  const [form, setForm] = useState<FormState>(emptyForm);
  const [errors, setErrors] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (debtToEdit) {
      setForm({
        name: debtToEdit.name,
        creditor: debtToEdit.creditor,
        total: String(debtToEdit.total),
        paid: String(debtToEdit.paid),
        dueDate: formatDate(debtToEdit.dueDate),
        remindDays: String(debtToEdit.remindDays),
        category: debtToEdit.category,
        notes: debtToEdit.notes ?? '',
      });
      setErrors([]);
      return;
    }

    setForm(emptyForm);
    setErrors([]);
  }, [debtToEdit, visible]);

  const title = useMemo(
    () => (debtToEdit ? 'Sửa khoản nợ' : 'Thêm khoản nợ'),
    [debtToEdit],
  );

  const updateField = (key: keyof FormState, value: string) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const handleSubmit = async () => {
    const nextErrors: string[] = [];
    const parsedDate = parseInputDate(form.dueDate);
    const total = parseCurrencyInput(form.total);
    const paid = parseCurrencyInput(form.paid);
    const remindDays = Number(form.remindDays);

    if (!form.name.trim()) nextErrors.push('name');
    if (!form.creditor.trim()) nextErrors.push('creditor');
    if (!(total > 0)) nextErrors.push('total');
    if (!parsedDate) nextErrors.push('dueDate');

    setErrors(nextErrors);
    if (nextErrors.length > 0) {
      return;
    }

    setSubmitting(true);

    try {
      const payload = {
        name: form.name.trim(),
        creditor: form.creditor.trim(),
        total,
        paid: Number.isFinite(paid) ? Math.max(0, paid) : 0,
        dueDate: parsedDate!,
        category: form.category,
        notes: form.notes.trim() || undefined,
        remindDays: Number.isFinite(remindDays) ? Math.max(0, remindDays) : 3,
      };

      if (debtToEdit) {
        await updateDebt(debtToEdit.id, payload);
      } else {
        await addDebt(payload);
      }

      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  const hasError = (field: string) => errors.includes(field);

  return (
    <Modal animationType="slide" transparent visible={visible} onRequestClose={onClose}>
      <Pressable style={styles.overlay} onPress={onClose}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.keyboard}
        >
          <Pressable style={styles.sheet} onPress={(event) => event.stopPropagation()}>
            <View style={styles.header}>
              <Text style={styles.title}>{title}</Text>
              <TouchableOpacity onPress={onClose}>
                <Text style={styles.close}>X</Text>
              </TouchableOpacity>
            </View>

            <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
              <TextInput
                placeholder="Tên khoản nợ *"
                placeholderTextColor={COLORS.textMuted}
                style={[styles.input, hasError('name') && styles.inputError]}
                value={form.name}
                onChangeText={(value) => updateField('name', value)}
              />
              <TextInput
                placeholder="Chủ nợ / tổ chức *"
                placeholderTextColor={COLORS.textMuted}
                style={[styles.input, hasError('creditor') && styles.inputError]}
                value={form.creditor}
                onChangeText={(value) => updateField('creditor', value)}
              />
              <TextInput
                placeholder="Tổng số tiền *"
                placeholderTextColor={COLORS.textMuted}
                style={[styles.input, hasError('total') && styles.inputError]}
                keyboardType="numeric"
                value={form.total}
                onChangeText={(value) => updateField('total', value)}
              />
              <TextInput
                placeholder="Đã thanh toán"
                placeholderTextColor={COLORS.textMuted}
                style={styles.input}
                keyboardType="numeric"
                value={form.paid}
                onChangeText={(value) => updateField('paid', value)}
              />
              <TextInput
                placeholder="dd/mm/yyyy *"
                placeholderTextColor={COLORS.textMuted}
                style={[styles.input, hasError('dueDate') && styles.inputError]}
                value={form.dueDate}
                onChangeText={(value) => updateField('dueDate', value)}
              />
              <TextInput
                placeholder="Nhắc trước (ngày)"
                placeholderTextColor={COLORS.textMuted}
                style={styles.input}
                keyboardType="numeric"
                value={form.remindDays}
                onChangeText={(value) => updateField('remindDays', value)}
              />

              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryRow}>
                {categories.map((category) => (
                  <TouchableOpacity
                    key={category.key}
                    style={[
                      styles.categoryPill,
                      form.category === category.key && styles.categoryPillActive,
                    ]}
                    onPress={() => setForm((current) => ({ ...current, category: category.key }))}
                  >
                    <Text
                      style={[
                        styles.categoryText,
                        form.category === category.key && styles.categoryTextActive,
                      ]}
                    >
                      {category.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              <TextInput
                placeholder="Ghi chú"
                placeholderTextColor={COLORS.textMuted}
                style={[styles.input, styles.notesInput]}
                multiline
                numberOfLines={3}
                value={form.notes}
                onChangeText={(value) => updateField('notes', value)}
              />

              <TouchableOpacity style={styles.submitButton} onPress={() => void handleSubmit()} disabled={submitting}>
                {submitting ? (
                  <ActivityIndicator color={COLORS.white} />
                ) : (
                  <Text style={styles.submitText}>
                    {debtToEdit ? 'Lưu thay đổi' : 'Thêm khoản nợ'}
                  </Text>
                )}
              </TouchableOpacity>
            </ScrollView>
          </Pressable>
        </KeyboardAvoidingView>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    backgroundColor: COLORS.overlay,
    flex: 1,
    justifyContent: 'flex-end',
  },
  keyboard: {
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: COLORS.sheet,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    maxHeight: '90%',
    padding: SPACING.lg,
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
  },
  title: {
    color: COLORS.text,
    fontSize: 22,
    fontWeight: '700',
  },
  close: {
    color: COLORS.textSecondary,
    fontSize: 18,
    fontWeight: '700',
  },
  input: {
    backgroundColor: COLORS.card,
    borderColor: COLORS.border,
    borderRadius: 14,
    borderWidth: 1,
    color: COLORS.text,
    marginBottom: SPACING.md,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  inputError: {
    borderColor: COLORS.overdue,
  },
  categoryRow: {
    marginBottom: SPACING.md,
  },
  categoryPill: {
    backgroundColor: COLORS.card,
    borderColor: COLORS.border,
    borderRadius: 999,
    borderWidth: 1,
    marginRight: SPACING.sm,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  categoryPillActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  categoryText: {
    color: COLORS.textSecondary,
    fontSize: 13,
    fontWeight: '600',
  },
  categoryTextActive: {
    color: COLORS.white,
  },
  notesInput: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  submitButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 14,
    marginBottom: SPACING.lg,
    paddingVertical: 14,
  },
  submitText: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: '700',
    textAlign: 'center',
  },
});
