import * as SecureStore from 'expo-secure-store';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { StorageKeys } from '../types';

/**
 * Secure Storage Service using Expo SecureStore
 * For sensitive data like auth tokens
 */
export class SecureStorageService {
    static async setItem(key: StorageKeys, value: string): Promise<void> {
        try {
            await SecureStore.setItemAsync(key, value);
        } catch (error) {
            console.error(`Error setting secure item ${key}:`, error);
            throw error;
        }
    }

    static async getItem(key: StorageKeys): Promise<string | null> {
        try {
            return await SecureStore.getItemAsync(key);
        } catch (error) {
            console.error(`Error getting secure item ${key}:`, error);
            return null;
        }
    }

    static async removeItem(key: StorageKeys): Promise<void> {
        try {
            await SecureStore.deleteItemAsync(key);
        } catch (error) {
            console.error(`Error removing secure item ${key}:`, error);
            throw error;
        }
    }

    static async clear(): Promise<void> {
        try {
            // Clear all auth-related secure data
            await Promise.all([
                SecureStore.deleteItemAsync(StorageKeys.AUTH_TOKEN),
                SecureStore.deleteItemAsync(StorageKeys.REFRESH_TOKEN),
            ]);
        } catch (error) {
            console.error('Error clearing secure storage:', error);
            throw error;
        }
    }
}

/**
 * App Storage Service using AsyncStorage
 * For non-sensitive app data
 */
export class AppStorageService {
    static async setItem<T>(key: StorageKeys, value: T): Promise<void> {
        try {
            const jsonValue = JSON.stringify(value);
            await AsyncStorage.setItem(key, jsonValue);
        } catch (error) {
            console.error(`Error setting item ${key}:`, error);
            throw error;
        }
    }

    static async getItem<T>(key: StorageKeys): Promise<T | null> {
        try {
            const jsonValue = await AsyncStorage.getItem(key);
            return jsonValue != null ? JSON.parse(jsonValue) : null;
        } catch (error) {
            console.error(`Error getting item ${key}:`, error);
            return null;
        }
    }

    static async removeItem(key: StorageKeys): Promise<void> {
        try {
            await AsyncStorage.removeItem(key);
        } catch (error) {
            console.error(`Error removing item ${key}:`, error);
            throw error;
        }
    }

    static async clear(): Promise<void> {
        try {
            await AsyncStorage.clear();
        } catch (error) {
            console.error('Error clearing storage:', error);
            throw error;
        }
    }

    static async multiGet(keys: StorageKeys[]): Promise<Record<string, any>> {
        try {
            const result = await AsyncStorage.multiGet(keys);
            const data: Record<string, any> = {};
            result.forEach(([key, value]) => {
                if (value) {
                    data[key] = JSON.parse(value);
                }
            });
            return data;
        } catch (error) {
            console.error('Error in multiGet:', error);
            return {};
        }
    }
}

/**
 * Unified Storage Service
 * Provides a simple interface for all storage operations
 */
export const StorageService = {
    // Secure storage methods
    setSecure: SecureStorageService.setItem,
    getSecure: SecureStorageService.getItem,
    removeSecure: SecureStorageService.removeItem,
    clearSecure: SecureStorageService.clear,

    // App storage methods  
    set: AppStorageService.setItem,
    get: AppStorageService.getItem,
    remove: AppStorageService.removeItem,
    clear: AppStorageService.clear,
    multiGet: AppStorageService.multiGet,
};
