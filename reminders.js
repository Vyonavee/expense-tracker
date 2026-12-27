// Phone reminders (local notifications)
import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';

export const supported = true;
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false,
  }),
});

export const isOn = async () => (await Notifications.getAllScheduledNotificationsAsync()).length > 0;
export const turnOff = () => Notifications.cancelAllScheduledNotificationsAsync();

export async function turnOn() {
  // Expo Go on Android (SDK 58) can fail here, so fall back to the default channel
  let channelId;
  if (Platform.OS === 'android') {
    try {
      await Notifications.setNotificationChannelAsync('reminders', {
        name: 'Daily reminders', importance: Notifications.AndroidImportance.DEFAULT,
      });
      channelId = 'reminders';
    } catch (e) {
      console.log('Using the default notification channel');
    }
  }
  const { granted } = await Notifications.requestPermissionsAsync();
  if (!granted) throw new Error('Allow notifications in your phone settings.');
  await turnOff(); // avoids duplicates
  for (const hour of [13, 15, 21]) {
    await Notifications.scheduleNotificationAsync({
      content: { title: 'Expense Tracker', body: 'Spent anything? Record it now.' },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour, minute: 0, channelId },
    });
  }
}