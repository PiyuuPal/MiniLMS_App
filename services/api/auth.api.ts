import { apiClient, handleApiError } from './api.client';
import { AuthResponse, LoginRequest, RegisterRequest, User } from '../../types';
import { SecureStorageService, AppStorageService } from '../storage.service';
import { StorageKeys } from '../../types';

/**
 * Authentication API Service
 */
export const authApi = {
    /**
     * Login user
     */
    async login(credentials: LoginRequest): Promise<AuthResponse> {
        try {
            const response = await apiClient.post<AuthResponse>('/api/v1/users/login', credentials);

            // Store tokens and user data
            if (response.data.success) {
                await SecureStorageService.setItem(StorageKeys.AUTH_TOKEN, response.data.data.accessToken);
                await SecureStorageService.setItem(StorageKeys.REFRESH_TOKEN, response.data.data.refreshToken);
                await AppStorageService.setItem(StorageKeys.USER_DATA, response.data.data.user);
                await AppStorageService.setItem(StorageKeys.LAST_APP_OPEN, new Date().toISOString());
            }

            return response.data;
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    },

    /**
     * Register new user
     */
    async register(userData: RegisterRequest): Promise<AuthResponse> {
        try {
            const response = await apiClient.post<AuthResponse>('/api/v1/users/register', userData);

            // Store tokens and user data
            if (response.data.success) {
                await SecureStorageService.setItem(StorageKeys.AUTH_TOKEN, response.data.data.accessToken);
                await SecureStorageService.setItem(StorageKeys.REFRESH_TOKEN, response.data.data.refreshToken);
                await AppStorageService.setItem(StorageKeys.USER_DATA, response.data.data.user);
                await AppStorageService.setItem(StorageKeys.LAST_APP_OPEN, new Date().toISOString());
            }

            return response.data;
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    },

    /**
     * Logout user
     */
    async logout(): Promise<void> {
        try {
            // Call logout endpoint if available
            try {
                await apiClient.post('/api/v1/users/logout');
            } catch (error) {
                // Continue even if logout endpoint fails
                console.error('Logout endpoint error:', error);
            }

            // Clear all stored data
            await SecureStorageService.clear();
            await AppStorageService.clear();
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    },

    /**
     * Get current user profile
     */
    async getCurrentUser(): Promise<User> {
        try {
            const response = await apiClient.get<{ success: boolean; data: User }>('/api/v1/users/current-user');

            if (response.data.success) {
                await AppStorageService.setItem(StorageKeys.USER_DATA, response.data.data);
                return response.data.data;
            }

            throw new Error('Failed to fetch user profile');
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    },

    /**
     * Update user profile
     */
    async updateProfile(updates: Partial<User>): Promise<User> {
        try {
            const response = await apiClient.patch<{ success: boolean; data: User }>(
                '/api/v1/users/profile',
                updates
            );

            if (response.data.success) {
                await AppStorageService.setItem(StorageKeys.USER_DATA, response.data.data);
                return response.data.data;
            }

            throw new Error('Failed to update profile');
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    },

    /**
     * Update user avatar
     */
    async updateAvatar(uri: string): Promise<User> {
        try {
            const formData = new FormData();
            const filename = uri.split('/').pop() || 'avatar.jpg';
            const match = /\.(\w+)$/.exec(filename);
            const type = match ? `image/${match[1]}` : 'image/jpeg';

            formData.append('avatar', {
                uri,
                name: filename,
                type,
            } as any);

            const response = await apiClient.patch<{ success: boolean; data: User }>(
                '/api/v1/users/avatar',
                formData,
                {
                    headers: {
                        'Content-Type': 'multipart/form-data',
                    },
                    transformRequest: (data, headers) => {
                        return data;
                    },
                }
            );

            if (response.data.success) {
                await AppStorageService.setItem(StorageKeys.USER_DATA, response.data.data);
                return response.data.data;
            }

            throw new Error('Failed to update avatar');
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    },

    /**
     * Validate stored auth token
     */
    async validateToken(): Promise<boolean> {
        try {
            const token = await SecureStorageService.getItem(StorageKeys.AUTH_TOKEN);
            if (!token) return false;

            // Try to fetch current user to validate token
            await this.getCurrentUser();
            return true;
        } catch (error) {
            // Token is invalid
            await SecureStorageService.clear();
            return false;
        }
    },
};
