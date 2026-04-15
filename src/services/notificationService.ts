import * as Notifications from 'expo-notifications';
import dayjs from 'dayjs';
import { Platform } from 'react-native';

import { Debt } from '../types';
import { calcDaysLeft } from './dateUtils';

let permissionRequest: Promise<boolean> | null = null;

export async function requestPermissions(): Promise<boolean> {
  if (!permissionRequest) {
    permissionRequest = (async () => {
      try {
        if (Platform.OS === 'android') {
          await Notifications.setNotificationChannelAsync('debt-reminders', {
            name: 'Debt reminders',
            importance: Notifications.AndroidImportance.DEFAULT,
          });
        }

        const settings = await Notifications.getPermissionsAsync();

        if (settings.granted) {
          return true;
        }

        const requested = await Notifications.requestPermissionsAsync();
        return requested.granted;
      } catch (error) {
        console.error('Failed to request notification permissions', error);
        permissionRequest = null;
        return false;
      }
    })();
  }

  return permissionRequest;
}

export async function scheduleDebtReminder(debt: Debt): Promise<string | null> {
  try {
    if (debt.status === 'paid') {
      return null;
    }

    const dueDate = dayjs(debt.dueDate).startOf('day');
    const triggerDate = dueDate.subtract(debt.remindDays, 'day').hour(9).minute(0).second(0).millisecond(0);

    if (triggerDate.isBefore(dayjs()) || calcDaysLeft(debt.dueDate) < 0) {
      return null;
    }

    return await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Gemo nhắc lịch thanh toán',
        body: `${debt.name} sẽ đến hạn vào ${dueDate.format('DD/MM/YYYY')}.`,
        data: {
          debtId: debt.id,
        },
      },
      trigger: {
        channelId: 'debt-reminders',
        date: triggerDate.toDate(),
      },
    });
  } catch (error) {
    console.error('Failed to schedule debt reminder', error);
    return null;
  }
}

export async function cancelReminder(notificationId: string): Promise<void> {
  try {
    await Notifications.cancelScheduledNotificationAsync(notificationId);
  } catch (error) {
    console.error('Failed to cancel notification', error);
  }
}

export async function rescheduleAll(debts: Debt[]): Promise<void> {
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();

    const permissionGranted = await requestPermissions();
    if (!permissionGranted) {
      return;
    }

    await Promise.all(debts.map((debt) => scheduleDebtReminder(debt)));
  } catch (error) {
    console.error('Failed to reschedule notifications', error);
  }
}
