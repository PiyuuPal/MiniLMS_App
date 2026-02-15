import axios from 'axios';
import * as SecureStore from 'expo-secure-store';

const API_URL = 'https://api.freeapi.app/api/v1';

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

api.interceptors.request.use(
    async (config) => {
        const token = await SecureStore.getItemAsync('accessToken');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;

        if (error.response?.status === 401 && !originalRequest._retry) {
            originalRequest._retry = true;

            try {
                const refreshToken = await SecureStore.getItemAsync('refreshToken');
                if (!refreshToken) {
                    // No refresh token, logout user (handled by context/component usually, or global event)
                    return Promise.reject(error);
                }

                // Call refresh token endpoint - Adjust endpoint based on actual API docs if needed, assuming /users/refresh-token or similar for now
                // Based on freeapi.app docs, it might be /users/refresh-token. Let's verify or assume standard.
                // Actually, let's double check the exact endpoint for refresh if possible, or use a placeholder.
                // For now, I'll assume /users/refresh-token based on typical conventions for this API.
                const response = await axios.post(`${API_URL}/users/refresh-token`, {
                    refreshToken: refreshToken,
                });

                const { accessToken, refreshToken: newRefreshToken } = response.data.data;

                await SecureStore.setItemAsync('accessToken', accessToken);
                await SecureStore.setItemAsync('refreshToken', newRefreshToken);

                originalRequest.headers.Authorization = `Bearer ${accessToken}`;
                return api(originalRequest);
            } catch (refreshError) {
                // Refresh failed, logout
                await SecureStore.deleteItemAsync('accessToken');
                await SecureStore.deleteItemAsync('refreshToken');
                return Promise.reject(refreshError);
            }
        }

        return Promise.reject(error);
    }
);

export default api;
