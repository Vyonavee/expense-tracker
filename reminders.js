// Phone reminders (local notifications)
import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';

export const supported = true;

// To change a reminder, edit its time (24-hour clock) or words here
const REMINDERS = [
  {
    hour: 10,
    title: 'Morning Check',
    body: 'Morning spend check! ☕ Log that breakfast or matatu fare before you forget.',
  },
  {
    hour: 16,
    title: 'Afternoon Reset',
    body: 'Midday money check 💸 Lunch, snacks, or errands—drop them in now.',
  },
  {
    hour: 21,
    title: 'Nightly Wrap-Up',
    body: 'Hi! 🌙 Log today’s last coins so your balance wakes up clean.',
  },
];

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false,
  }),
});

export const isOn = async () => (await Notifications.getAllScheduledNotificationsAsync()).length > 0;
export const turnOff = () => Notifications.cancelAllScheduledNotificationsAsync();

export async function turnOn() {
  // Expo Go on Android can fail here, so fall back to the default channel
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
  for (const { hour, title, body } of REMINDERS) {
    await Notifications.scheduleNotificationAsync({
      content: { title, body },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour, minute: 0, channelId },
    });
  }
}