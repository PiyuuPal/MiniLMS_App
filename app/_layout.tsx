import '../global.css';
import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { AuthProvider } from '../contexts/AuthContext';
import { GluestackUIProvider, Text } from '@gluestack-ui/themed';
import { config } from '@gluestack-ui/config';
import Toast from 'react-native-toast-message';
import { View } from 'react-native';

export default function RootLayout() {
    return (
        <GluestackUIProvider config={config}>
            <AuthProvider>
                <Stack screenOptions={{ headerShown: false }}>
                    <Stack.Screen name="(tabs)" options={{ title: '' }} />
                    <Stack.Screen name="(auth)" />
                    <Stack.Screen name="course/[id]" options={{ presentation: 'card', headerShown: true, title: 'Course Details', headerBackTitle: '' }} />
                    <Stack.Screen name="webview/[courseId]" options={{ presentation: 'card', headerShown: true, title: 'Course Content', headerBackTitle: '' }} />
                </Stack>
                <StatusBar style="auto" />
                <Toast />
            </AuthProvider>
        </GluestackUIProvider>
    );
}
