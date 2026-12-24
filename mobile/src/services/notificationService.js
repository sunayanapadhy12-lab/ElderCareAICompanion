import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform } from 'react-native';

// Configure notification behavior
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

class NotificationService {
  constructor() {
    this.expoPushToken = null;
  }

  async initializeNotifications() {
    try {
      if (!Device.isDevice) {
        console.log('Must use physical device for Push Notifications');
        return null;
      }

      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;
      
      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }
      
      if (finalStatus !== 'granted') {
        console.log('Failed to get push token for push notification!');
        return null;
      }

      const token = (await Notifications.getExpoPushTokenAsync()).data;
      this.expoPushToken = token;
      console.log('Expo push token:', token);

      if (Platform.OS === 'android') {
        Notifications.setNotificationChannelAsync('default', {
          name: 'default',
          importance: Notifications.AndroidImportance.MAX,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: '#FF231F7C',
        });

        // Create medication reminder channel
        Notifications.setNotificationChannelAsync('medication', {
          name: 'Medication Reminders',
          importance: Notifications.AndroidImportance.HIGH,
          vibrationPattern: [0, 250, 250, 250],
          sound: 'default',
        });

        // Create emergency channel
        Notifications.setNotificationChannelAsync('emergency', {
          name: 'Emergency Alerts',
          importance: Notifications.AndroidImportance.MAX,
          vibrationPattern: [0, 1000, 500, 1000],
          sound: 'default',
        });
      }

      return token;
    } catch (error) {
      console.error('Error initializing notifications:', error);
      return null;
    }
  }

  async scheduleMedicationReminder(medication, time) {
    try {
      const [hours, minutes] = time.split(':').map(Number);
      const now = new Date();
      const scheduledTime = new Date();
      scheduledTime.setHours(hours, minutes, 0, 0);

      // If the time has passed today, schedule for tomorrow
      if (scheduledTime <= now) {
        scheduledTime.setDate(scheduledTime.getDate() + 1);
      }

      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: 'Medication Reminder',
          body: `Time to take your ${medication.name} - ${medication.dosage.amount}`,
          data: {
            type: 'medication',
            medicationId: medication._id,
            medicationName: medication.name,
          },
          sound: 'default',
        },
        trigger: {
          date: scheduledTime,
          repeats: true,
          type: Notifications.SchedulableTriggerInputTypes.DATE,
        },
        identifier: `medication_${medication._id}_${time}`,
      });

      return notificationId;
    } catch (error) {
      console.error('Error scheduling medication reminder:', error);
      return null;
    }
  }

  async cancelMedicationReminder(medicationId, time) {
    try {
      const identifier = `medication_${medicationId}_${time}`;
      await Notifications.cancelScheduledNotificationAsync(identifier);
    } catch (error) {
      console.error('Error canceling medication reminder:', error);
    }
  }

  async scheduleHealthCheckReminder() {
    try {
      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: 'Health Check Reminder',
          body: 'How are you feeling today? Take a moment to record your health status.',
          data: {
            type: 'health_check',
          },
        },
        trigger: {
          hour: 9,
          minute: 0,
          repeats: true,
          type: Notifications.SchedulableTriggerInputTypes.DAILY,
        },
        identifier: 'daily_health_check',
      });

      return notificationId;
    } catch (error) {
      console.error('Error scheduling health check reminder:', error);
      return null;
    }
  }

  async sendEmergencyNotification(emergencyData) {
    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: 'Emergency Alert Sent',
          body: 'Your emergency contacts have been notified. Help is on the way.',
          data: {
            type: 'emergency_sent',
            emergencyId: emergencyData.emergencyId,
          },
          sound: 'default',
        },
        trigger: null, // Send immediately
      });
    } catch (error) {
      console.error('Error sending emergency notification:', error);
    }
  }

  async sendConversationReminder() {
    try {
      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: 'Your AI Companion Misses You',
          body: 'It\'s been a while since we last talked. How are you doing today?',
          data: {
            type: 'conversation_reminder',
          },
        },
        trigger: {
          seconds: 24 * 60 * 60, // 24 hours
          repeats: false,
          type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        },
        identifier: 'conversation_reminder',
      });

      return notificationId;
    } catch (error) {
      console.error('Error scheduling conversation reminder:', error);
      return null;
    }
  }

  async cancelAllNotifications() {
    try {
      await Notifications.cancelAllScheduledNotificationsAsync();
    } catch (error) {
      console.error('Error canceling all notifications:', error);
    }
  }

  async getScheduledNotifications() {
    try {
      return await Notifications.getAllScheduledNotificationsAsync();
    } catch (error) {
      console.error('Error getting scheduled notifications:', error);
      return [];
    }
  }

  getExpoPushToken() {
    return this.expoPushToken;
  }

  // Handle notification responses (when user taps notification)
  addNotificationResponseListener(callback) {
    return Notifications.addNotificationResponseReceivedListener(callback);
  }

  // Handle notifications received while app is in foreground
  addNotificationReceivedListener(callback) {
    return Notifications.addNotificationReceivedListener(callback);
  }
}

export const notificationService = new NotificationService();

// Initialize notifications
export const initializeNotifications = async () => {
  return await notificationService.initializeNotifications();
};