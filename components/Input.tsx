import React, { useState } from 'react';
import { TextInput, View, Text, TextInputProps } from 'react-native';

interface InputProps extends TextInputProps {
    label?: string;
    error?: string;
    containerClassName?: string;
}

import { Ionicons } from '@expo/vector-icons';

export const Input: React.FC<InputProps & { leftIcon?: keyof typeof Ionicons.glyphMap }> = ({
    label,
    error,
    containerClassName = '',
    className = '',
    leftIcon,
    ...props
}) => {
    const [isFocused, setIsFocused] = useState(false);

    const getBorderColor = () => {
        if (error) return 'border-red-500 bg-red-50';
        if (isFocused) return 'border-primary-600 bg-white ring-1 ring-primary-100';
        return 'border-gray-200 bg-gray-50';
    };

    const getIconColor = () => {
        if (error) return '#EF4444';
        if (isFocused) return '#2563eb';
        return '#9CA3AF';
    };

    return (
        <View className={`mb-5 ${containerClassName}`}>
            {label && (
                <Text className="text-gray-800 font-semibold mb-2 ml-1 text-sm uppercase tracking-wider">
                    {label}
                </Text>
            )}
            <View className="relative">
                {leftIcon && (
                    <View className="absolute left-4 top-4 z-10">
                        <Ionicons name={leftIcon} size={20} color={getIconColor()} />
                    </View>
                )}
                <TextInput
                    className={`border-2 rounded-xl py-4 text-gray-900 text-base font-medium ${leftIcon ? 'pl-11 pr-4' : 'px-4'
                        } ${getBorderColor()} ${className}`}
                    onFocus={() => setIsFocused(true)}
                    onBlur={() => setIsFocused(false)}
                    placeholderTextColor="#9CA3AF"
                    selectionColor="#2563eb"
                    {...props}
                />
            </View>
            {error && <Text className="text-red-500 text-xs font-medium mt-1.5 ml-1">{error}</Text>}
        </View>
    );
};
