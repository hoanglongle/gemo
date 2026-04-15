import { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

import { COLORS, SPACING } from '../constants/theme';
import { NotificationInfo } from '../types';

interface NotificationBarProps {
  notifications: NotificationInfo[];
}

function NotificationBar({ notifications }: NotificationBarProps) {
  if (notifications.length === 0) {
    return null;
  }

  return (
    <LinearGradient colors={['#2b164d', '#1e1b4b']} style={styles.container}>
      {notifications.map((notification) => (
        <View key={notification.id} style={styles.row}>
          <Text style={styles.icon}>{notification.type === 'overdue' ? '🚨' : '⏰'}</Text>
          <Text
            style={[
              styles.message,
              notification.type === 'overdue' ? styles.overdueText : styles.warningText,
            ]}
          >
            {notification.message}
          </Text>
        </View>
      ))}
    </LinearGradient>
  );
}

export default memo(NotificationBar);

const styles = StyleSheet.create({
  container: {
    borderColor: '#5b3ea6',
    borderRadius: 18,
    borderWidth: 1,
    gap: SPACING.sm,
    marginBottom: SPACING.lg,
    padding: SPACING.md,
  },
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  icon: {
    fontSize: 16,
  },
  message: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
  },
  overdueText: {
    color: '#fca5a5',
  },
  warningText: {
    color: '#fcd34d',
  },
});
