import React from 'react';
import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNetworkStatus } from '../hooks/useNetworkStatus';

export const OfflineBanner: React.FC = () => {
    const { isOnline } = useNetworkStatus();

    if (isOnline) return null;

    return (
        <View className="bg-red-500 px-4 py-3 flex-row items-center" style={{ marginTop: -70 }}>
            <Ionicons name="cloud-offline" size={20} color="white" />
            <Text className="text-white ml-2 font-medium">
                No internet connection. Some features may be unavailable.
            </Text>
        </View>
    );
};
