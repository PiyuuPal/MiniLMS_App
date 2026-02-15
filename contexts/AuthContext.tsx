import React, { createContext, useContext, useState, useEffect } from 'react';
import * as SecureStore from 'expo-secure-store';
import api from '../services/api';
import { useRouter, useSegments } from 'expo-router';

interface User {
    _id: string;
    username: string;
    email: string;
    role: string;
    avatar?: {
        url: string;
        localPath: string;
        _id: string;
    };
}

interface AuthContextType {
    user: User | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    signIn: (data: any) => Promise<void>;
    signUp: (data: any) => Promise<void>;
    signOut: () => Promise<void>;
    updateAvatar: (uri: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
    const [user, setUser] = useState<User | null>(null);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const router = useRouter();
    const segments = useSegments();

    useEffect(() => {
        loadUser();
    }, []);

    const loadUser = async () => {
        try {
            const token = await SecureStore.getItemAsync('accessToken');
            const userString = await SecureStore.getItemAsync('user');

            if (token && userString) {
                setUser(JSON.parse(userString));
                setIsAuthenticated(true);
            }
        } catch (error) {
            console.error('Failed to load user', error);
            await signOut();
        } finally {
            setIsLoading(false);
        }
    };

    const signIn = async (data: any) => {
        try {
            console.log('Login Request Data:', JSON.stringify(data, null, 2));
            const response = await api.post('/users/login', data);
            console.log('Login Response Data:', JSON.stringify(response.data, null, 2));

            const { accessToken, refreshToken, user } = response.data.data;

            await SecureStore.setItemAsync('accessToken', accessToken);
            await SecureStore.setItemAsync('refreshToken', refreshToken);
            await SecureStore.setItemAsync('user', JSON.stringify(user));

            setUser(user);
            setIsAuthenticated(true);
        } catch (error: any) {
            console.error('Sign in failed', error.response?.data || error);
            throw error;
        }
    };

    const signUp = async (data: any) => {
        try {
            console.log('Register Request Data:', JSON.stringify(data, null, 2));
            const response = await api.post('/users/register', data);
            console.log('Register Response Data:', JSON.stringify(response.data, null, 2));

            if (response.data.data?.accessToken) {
                const { accessToken, refreshToken, user } = response.data.data;
                await SecureStore.setItemAsync('accessToken', accessToken);
                await SecureStore.setItemAsync('refreshToken', refreshToken);
                await SecureStore.setItemAsync('user', JSON.stringify(user));

                setUser(user);
                setIsAuthenticated(true);
            }
        } catch (error: any) {
            console.error('Sign up failed', error.response?.data || error);
            throw error;
        }
    };

    const signOut = async () => {
        try {
            await api.post('/users/logout');
        } catch (error) {
            // Ignore logout errors from server
        }

        await SecureStore.deleteItemAsync('accessToken');
        await SecureStore.deleteItemAsync('refreshToken');
        await SecureStore.deleteItemAsync('user');

        setUser(null);
        setIsAuthenticated(false);

        // Redirect handled by protected route logic usually, or explicit here
        router.replace('/(auth)/login');
    };

    const updateAvatar = async (uri: string) => {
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

            const response = await api.patch('/users/avatar', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
                transformRequest: (data, headers) => {
                    return data; // Prevent axios from stringifying FormData
                },
            });

            if (response.data.success) {
                const updatedUser = response.data.data;
                await SecureStore.setItemAsync('user', JSON.stringify(updatedUser));
                setUser(updatedUser);
            }
        } catch (error) {
            console.error('Update avatar failed', error);
            throw error;
        }
    };

    return (
        <AuthContext.Provider value={{ user, isAuthenticated, isLoading, signIn, signUp, signOut, updateAvatar }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
