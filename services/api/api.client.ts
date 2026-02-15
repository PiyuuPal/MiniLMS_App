import axios, { AxiosInstance, AxiosError, AxiosRequestConfig, InternalAxiosRequestConfig } from 'axios';
import { SecureStorageService } from '../storage.service';
import { StorageKeys } from '../../types';

const API_BASE_URL = 'https://api.freeapi.app';
const API_TIMEOUT = 15000; // 15 seconds
const MAX_RETRIES = 3;

/**
 * Create configured axios instance with interceptors
 */
const createApiClient = (): AxiosInstance => {
    const client = axios.create({
        baseURL: API_BASE_URL,
        timeout: API_TIMEOUT,
        headers: {
            'Content-Type': 'application/json',
        },
    });

    // Request interceptor - Add auth token to requests
    client.interceptors.request.use(
        async (config: InternalAxiosRequestConfig) => {
            const token = await SecureStorageService.getItem(StorageKeys.AUTH_TOKEN);
            if (token && config.headers) {
                config.headers.Authorization = `Bearer ${token}`;
            }
            return config;
        },
        (error) => Promise.reject(error)
    );

    // Response interceptor - Handle errors and retries
    client.interceptors.response.use(
        (response) => response,
        async (error: AxiosError) => {
            const originalRequest = error.config as AxiosRequestConfig & { _retry?: boolean; _retryCount?: number };

            // Handle 401 Unauthorized - Token expired
            if (error.response?.status === 401 && !originalRequest._retry) {
                originalRequest._retry = true;

                try {
                    // Attempt to refresh token
                    const refreshToken = await SecureStorageService.getItem(StorageKeys.REFRESH_TOKEN);
                    if (refreshToken) {
                        // Note: This endpoint might need to be adjusted based on actual API
                        const response = await axios.post(`${API_BASE_URL}/api/v1/users/refresh-token`, {
                            refreshToken,
                        });

                        const newAccessToken = response.data.data.accessToken;
                        await SecureStorageService.setItem(StorageKeys.AUTH_TOKEN, newAccessToken);

                        // Retry original request with new token
                        if (originalRequest.headers) {
                            originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
                        }
                        return client(originalRequest);
                    }
                } catch (refreshError) {
                    // Refresh failed - clear tokens and redirect to login
                    await SecureStorageService.clear();
                    // The app should handle this by redirecting to login
                    return Promise.reject(refreshError);
                }
            }

            // Handle timeout and network errors with retry logic
            if (
                (error.code === 'ECONNABORTED' || error.message === 'Network Error') &&
                (!originalRequest._retryCount || originalRequest._retryCount < MAX_RETRIES)
            ) {
                originalRequest._retryCount = (originalRequest._retryCount || 0) + 1;

                // Exponential backoff
                const delay = Math.pow(2, originalRequest._retryCount) * 1000;
                await new Promise((resolve) => setTimeout(resolve, delay));

                return client(originalRequest);
            }

            return Promise.reject(error);
        }
    );

    return client;
};

export const apiClient = createApiClient();

/**
 * API Error Handler
 */
export const handleApiError = (error: unknown): string => {
    if (axios.isAxiosError(error)) {
        if (error.response) {
            // Server responded with error
            const message = error.response.data?.message || error.response.statusText;
            return message;
        } else if (error.code === 'ECONNABORTED') {
            return 'Request timeout. Please check your internet connection and try again.';
        } else if (error.message === 'Network Error') {
            return 'Network error. Please check your internet connection.';
        }
    }
    return 'An unexpected error occurred. Please try again.';
};
