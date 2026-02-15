import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform } from 'react-native';
import { AppStorageService } from './storage.service';
import { StorageKeys } from '../types';

// Configure notification behavior
Notifications.setNotificationHandler({
    handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: true,
    }),
});

/**
 * Notification Service
 */
export const notificationService = {
    /**
     * Request notification permissions
     */
    async requestPermissions(): Promise<boolean> {
        if (!Device.isDevice) {
            console.log('Notifications only work on physical devices');
            return false;
        }

        const { status: existingStatus } = await Notifications.getPermissionsAsync();
        let finalStatus = existingStatus;

        if (existingStatus !== 'granted') {
            const { status } = await Notifications.requestPermissionsAsync();
            finalStatus = status;
        }

        if (finalStatus !== 'granted') {
            console.log('Failed to get notification permissions');
            return false;
        }

        // Configure channel for Android
        if (Platform.OS === 'android') {
            await Notifications.setNotificationChannelAsync('default', {
                name: 'default',
                importance: Notifications.AndroidImportance.MAX,
                vibrationPattern: [0, 250, 250, 250],
                lightColor: '#FF231F7C',
            });
        }

        return true;
    },

    /**
     * Send local notification for 5+ bookmarks
     */
    async sendBookmarkNotification(count: number): Promise<void> {
        try {
            await Notifications.scheduleNotificationAsync({
                content: {
                    title: '🎉 Great Progress!',
                    body: `You've bookmarked ${count} courses! Ready to start learning?`,
                    data: { type: 'bookmark_milestone' },
                    sound: true,
                },
                trigger: null, // Send immediately
            });
        } catch (error) {
            console.error('Error sending bookmark notification:', error);
        }
    },

    /**
     * Schedule 24-hour inactivity reminder
     */
    async scheduleInactivityReminder(): Promise<void> {
        try {
            // Cancel any existing inactivity reminders
            await this.cancelInactivityReminder();

            // Schedule notification for 24 hours from now
            await Notifications.scheduleNotificationAsync({
                content: {
                    title: '📚 Time to Learn!',
                    body: "We haven't seen you in a while. Check out new courses!",
                    data: { type: 'inactivity_reminder' },
                    sound: true,
                },
                trigger: {
                    type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
                    seconds: 24 * 60 * 60, // 24 hours
                    repeats: false,
                },
                identifier: 'inactivity-reminder',
            });
        } catch (error) {
            console.error('Error scheduling inactivity reminder:', error);
        }
    },

    /**
     * Cancel inactivity reminder
     */
    async cancelInactivityReminder(): Promise<void> {
        try {
            const scheduledNotifications = await Notifications.getAllScheduledNotificationsAsync();
            const inactivityNotification = scheduledNotifications.find(
                (notif) => notif.identifier === 'inactivity-reminder'
            );

            if (inactivityNotification) {
                await Notifications.cancelScheduledNotificationAsync('inactivity-reminder');
            }
        } catch (error) {
            console.error('Error canceling inactivity reminder:', error);
        }
    },

    /**
     * Update last app open timestamp and reschedule reminder
     */
    async updateLastAppOpen(): Promise<void> {
        try {
            await AppStorageService.setItem(StorageKeys.LAST_APP_OPEN, new Date().toISOString());
            await this.scheduleInactivityReminder();
        } catch (error) {
            console.error('Error updating last app open:', error);
        }
    },

    /**
     * Check if user has been inactive for 24 hours
     */
    async checkInactivity(): Promise<boolean> {
        try {
            const lastOpen = await AppStorageService.getItem<string>(StorageKeys.LAST_APP_OPEN);
            if (!lastOpen) return false;

            const lastOpenDate = new Date(lastOpen);
            const now = new Date();
            const hoursSinceLastOpen = (now.getTime() - lastOpenDate.getTime()) / (1000 * 60 * 60);

            return hoursSinceLastOpen >= 24;
        } catch (error) {
            console.error('Error checking inactivity:', error);
            return false;
        }
    },

    /**
     * Get notification permission status
     */
    async getPermissionStatus(): Promise<string> {
        const { status } = await Notifications.getPermissionsAsync();
        return status;
    },
};
