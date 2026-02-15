import React, { useState } from 'react';
import Toast from 'react-native-toast-message';
import { View, Text, ScrollView, KeyboardAvoidingView, Platform, Alert, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useAuth } from '../../contexts/AuthContext';
import { Button } from '../../components/Button';
import { Input } from '../../components/Input';
import { StatusBar } from 'expo-status-bar';

export default function LoginScreen() {
    const router = useRouter();
    const { signIn } = useAuth();

    const [identifier, setIdentifier] = useState(''); // Changed from username to identifier
    const [password, setPassword] = useState('');
    const [errors, setErrors] = useState({ identifier: '', password: '' });
    const [isLoading, setIsLoading] = useState(false);

    const validateForm = (): boolean => {
        const newErrors = { identifier: '', password: '' };
        let isValid = true;

        if (!identifier.trim()) {
            newErrors.identifier = 'Username or Email is required';
            isValid = false;
        }

        if (!password.trim()) {
            newErrors.password = 'Password is required';
            isValid = false;
        } else if (password.length < 6) {
            newErrors.password = 'Password must be at least 6 characters';
            isValid = false;
        }

        setErrors(newErrors);
        return isValid;
    };

    const handleLogin = async () => {
        if (!validateForm()) return;

        try {
            setIsLoading(true);

            // Determine if input is email or username
            const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(identifier);
            const loginData = isEmail
                ? { email: identifier.toLowerCase(), password }
                : { username: identifier.toLowerCase(), password };

            await signIn(loginData);

            Toast.show({
                type: 'success',
                text1: 'Welcome back!',
                text2: 'You have successfully signed in.',
                position: 'bottom'
            });

            router.replace('/');
        } catch (error: any) {
            console.error('Login error full object:', error);
            let message = 'An error occurred during login';

            if (error.response) {
                // The request was made and the server responded with a status code
                // that falls out of the range of 2xx
                console.log('Error data:', error.response.data);
                console.log('Error status:', error.response.status);

                if (error.response.status === 404) {
                    message = 'User not found. Please check your username/email or register.';
                } else if (error.response.status === 401) {
                    message = 'Invalid password. Please try again.';
                } else {
                    message = error.response.data?.message || 'Server error';
                }
            } else if (error.request) {
                // The request was made but no response was received
                message = 'Network error. Please check your connection.';
            } else {
                message = error.message;
            }

            Toast.show({
                type: 'error',
                text1: 'Login Failed',
                text2: message,
                position: 'bottom'
            });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <View className="flex-1 bg-white">
            <StatusBar style="dark" />
            <SafeAreaView className="flex-1">
                <KeyboardAvoidingView
                    behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                    className="flex-1"
                >
                    <ScrollView
                        contentContainerClassName="flex-grow justify-center px-6"
                        showsVerticalScrollIndicator={false}
                    >
                        {/* Header Section */}
                        <View className="items-center mb-12 mt-10">
                            <View className="w-24 h-24 bg-primary-600 rounded-[2rem] items-center justify-center shadow-xl shadow-primary-200 rotate-3 mb-6">
                                <Text className="text-white text-5xl font-black italic">L</Text>
                            </View>
                            <Text className="text-4xl font-black text-gray-900 tracking-tight text-center">
                                Welcome Back
                            </Text>
                            <Text className="text-gray-500 text-lg font-medium mt-2 text-center max-w-[80%]">
                                Sign in to continue your learning journey
                            </Text>
                        </View>

                        {/* Form Section */}
                        <View className="bg-white rounded-3xl p-1 mb-8">
                            <View className="gap-y-6">
                                <Input
                                    label="Username or Email"
                                    placeholder="Enter your username or email"
                                    value={identifier}
                                    onChangeText={(text) => {
                                        setIdentifier(text);
                                        if (errors.identifier) setErrors({ ...errors, identifier: '' });
                                    }}
                                    error={errors.identifier}
                                    autoCapitalize="none"
                                    autoCorrect={false}
                                    leftIcon="person-outline"
                                />

                                <View>
                                    <Input
                                        label="Password"
                                        placeholder="Enter your password"
                                        value={password}
                                        onChangeText={(text) => {
                                            setPassword(text);
                                            if (errors.password) setErrors({ ...errors, password: '' });
                                        }}
                                        error={errors.password}
                                        secureTextEntry
                                        autoCapitalize="none"
                                        leftIcon="lock-closed-outline"
                                    />
                                    <TouchableOpacity
                                        className="self-end mt-2"
                                        onPress={() => Alert.alert('Forgot Password', 'Please contact support to reset your password.')}
                                    >
                                        <Text className="text-primary-600 font-semibold text-sm">
                                            Forgot Password?
                                        </Text>
                                    </TouchableOpacity>
                                </View>
                            </View>

                            <View className="mt-10">
                                <Button
                                    title="Sign In"
                                    onPress={handleLogin}
                                    isLoading={isLoading}
                                    size="md"
                                    className="rounded-2xl shadow-lg shadow-primary-200"
                                />
                            </View>
                        </View>

                        {/* Footer */}
                        <View className="flex-row justify-center items-center pb-8">
                            <Text className="text-gray-500 font-medium text-base">
                                Don't have an account?{' '}
                            </Text>
                            <TouchableOpacity onPress={() => router.push('/(auth)/register')}>
                                <Text className="text-primary-600 font-bold text-base">
                                    Create Account
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </ScrollView>
                </KeyboardAvoidingView>
            </SafeAreaView>
        </View>
    );
}
