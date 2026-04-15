import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import { COLORS, SPACING } from '../constants/theme';
import { useDebt } from '../context/DebtContext';
import { Debt } from '../types';
import { formatCurrency, parseCurrencyInput } from '../utils/formatUtils';

interface PaymentModalProps {
  visible: boolean;
  onClose: () => void;
  debt: Debt | null;
}

const presets = [500000, 1000000, 2000000, 5000000];

export default function PaymentModal({ visible, onClose, debt }: PaymentModalProps) {
  const { recordPayment } = useDebt();
  const [amount, setAmount] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (visible) {
      setAmount('');
      setError('');
    }
  }, [visible]);

  if (!debt) {
    return null;
  }

  const remaining = Math.max(0, debt.total - debt.paid);

  const handleSubmit = async () => {
    const numericAmount = parseCurrencyInput(amount);

    if (!(numericAmount > 0) || numericAmount > remaining) {
      setError('Số tiền thanh toán không hợp lệ.');
      return;
    }

    setError('');
    setSubmitting(true);

    try {
      await recordPayment(debt.id, numericAmount);
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal animationType="slide" transparent visible={visible} onRequestClose={onClose}>
      <Pressable style={styles.overlay} onPress={onClose}>
        <Pressable style={styles.sheet} onPress={(event) => event.stopPropagation()}>
          <Text style={styles.title}>{debt.name}</Text>
          <Text style={styles.subtitle}>Còn lại: {formatCurrency(remaining)}</Text>

          <TextInput
            placeholder="Nhập số tiền thanh toán"
            placeholderTextColor={COLORS.textMuted}
            keyboardType="numeric"
            style={styles.input}
            value={amount}
            onChangeText={setAmount}
          />

          <View style={styles.presets}>
            {presets.map((preset) => {
              const disabled = preset > remaining;

              return (
                <TouchableOpacity
                  key={preset}
                  disabled={disabled}
                  style={[styles.presetButton, disabled && styles.presetButtonDisabled]}
                  onPress={() => setAmount(String(preset))}
                >
                  <Text style={[styles.presetText, disabled && styles.presetTextDisabled]}>
                    {formatCurrency(preset)}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <TouchableOpacity style={styles.fullButton} onPress={() => setAmount(String(remaining))}>
            <Text style={styles.fullButtonText}>Trả toàn bộ ({formatCurrency(remaining)})</Text>
          </TouchableOpacity>

          {error ? <Text style={styles.error}>{error}</Text> : null}

          <TouchableOpacity style={styles.submitButton} onPress={() => void handleSubmit()} disabled={submitting}>
            {submitting ? (
              <ActivityIndicator color={COLORS.white} />
            ) : (
              <Text style={styles.submitText}>Xác nhận thanh toán</Text>
            )}
          </TouchableOpacity>
        </Pressable>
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
  sheet: {
    backgroundColor: COLORS.sheet,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: SPACING.lg,
  },
  title: {
    color: COLORS.text,
    fontSize: 22,
    fontWeight: '700',
    marginBottom: SPACING.xs,
  },
  subtitle: {
    color: COLORS.textSecondary,
    marginBottom: SPACING.md,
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
  presets: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  presetButton: {
    backgroundColor: COLORS.card,
    borderColor: COLORS.border,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  presetButtonDisabled: {
    opacity: 0.4,
  },
  presetText: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: '600',
  },
  presetTextDisabled: {
    color: COLORS.textMuted,
  },
  fullButton: {
    backgroundColor: '#111827',
    borderRadius: 12,
    marginBottom: SPACING.md,
    paddingVertical: 12,
  },
  fullButtonText: {
    color: '#86efac',
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'center',
  },
  error: {
    color: '#fca5a5',
    fontSize: 13,
    marginBottom: SPACING.sm,
  },
  submitButton: {
    backgroundColor: COLORS.paid,
    borderRadius: 14,
    paddingVertical: 14,
  },
  submitText: {
    color: '#052e16',
    fontSize: 15,
    fontWeight: '800',
    textAlign: 'center',
  },
});
