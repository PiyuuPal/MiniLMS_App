import React from 'react';
import { TouchableOpacity, Text, ActivityIndicator, View } from 'react-native';

interface ButtonProps {
    onPress: () => void;
    title: string;
    variant?: 'primary' | 'secondary' | 'outline';
    size?: 'sm' | 'md' | 'lg';
    isLoading?: boolean;
    disabled?: boolean;
    className?: string;
}

export const Button: React.FC<ButtonProps> = ({
    onPress,
    title,
    variant = 'primary',
    size = 'md',
    isLoading = false,
    disabled = false,
    className = '',
}) => {
    const getButtonClasses = () => {
        const baseClasses = 'rounded-xl items-center justify-center flex-row shadow-sm';

        const variantClasses = {
            primary: 'bg-primary-600 active:bg-primary-700',
            secondary: 'bg-gray-800 active:bg-gray-900',
            outline: 'bg-transparent border-2 border-primary-600 active:bg-primary-50',
        };

        const sizeClasses = {
            sm: 'px-4 py-2.5',
            md: 'px-6 py-3.5',
            lg: 'px-8 py-4.5',
        };

        const disabledClasses = disabled || isLoading ? 'opacity-50' : '';

        return `${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${disabledClasses} ${className}`;
    };

    const getTextClasses = () => {
        const baseClasses = 'font-bold tracking-tight';

        const variantClasses = {
            primary: 'text-white',
            secondary: 'text-white',
            outline: 'text-primary-600',
        };

        const sizeClasses = {
            sm: 'text-sm',
            md: 'text-base',
            lg: 'text-lg',
        };

        return `${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]}`;
    };

    return (
        <TouchableOpacity
            className={getButtonClasses()}
            onPress={onPress}
            disabled={disabled || isLoading}
            activeOpacity={0.8}
        >
            {isLoading ? (
                <ActivityIndicator size="small" color={variant === 'outline' ? '#2563eb' : '#fff'} />
            ) : (
                <Text className={getTextClasses()}>{title}</Text>
            )}
        </TouchableOpacity>
    );
};
