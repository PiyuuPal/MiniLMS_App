import React, { useState } from 'react';
import Toast from 'react-native-toast-message';
import { View, Text, ScrollView, KeyboardAvoidingView, Platform, Alert, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useAuth } from '../../contexts/AuthContext';
import { Button } from '../../components/Button';
import { Input } from '../../components/Input';
import { StatusBar } from 'expo-status-bar';

export default function RegisterScreen() {
    const router = useRouter();
    const { signUp } = useAuth(); // Changed from register to signUp

    const [email, setEmail] = useState('');
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [errors, setErrors] = useState({ email: '', username: '', password: '', confirmPassword: '' });
    const [isLoading, setIsLoading] = useState(false);

    const validateForm = (): boolean => {
        const newErrors = { email: '', username: '', password: '', confirmPassword: '' };
        let isValid = true;

        // Email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!email.trim()) {
            newErrors.email = 'Email is required';
            isValid = false;
        } else if (!emailRegex.test(email)) {
            newErrors.email = 'Please enter a valid email';
            isValid = false;
        }

        // Username validation
        if (!username.trim()) {
            newErrors.username = 'Username is required';
            isValid = false;
        } else if (username.length < 3) {
            newErrors.username = 'Username must be at least 3 characters';
            isValid = false;
        }

        // Password validation
        if (!password.trim()) {
            newErrors.password = 'Password is required';
            isValid = false;
        } else if (password.length < 6) {
            newErrors.password = 'Password must be at least 6 characters';
            isValid = false;
        }

        // Confirm password validation
        if (password !== confirmPassword) {
            newErrors.confirmPassword = 'Passwords do not match';
            isValid = false;
        }

        setErrors(newErrors);
        return isValid;
    };

    const handleRegister = async () => {
        if (!validateForm()) return;

        try {
            setIsLoading(true);
            // Ensure username and email are converted to lowercase before sending
            await signUp({ email: email.toLowerCase(), username: username.toLowerCase(), password, role: 'USER' });

            Toast.show({
                type: 'success',
                text1: 'Account Created',
                text2: 'Welcome! Your account has been created successfully.',
                position: 'bottom'
            });

            router.replace('/');
        } catch (error: any) {
            console.log('Registration error details:', error.response?.data);

            // Extract meaningful message from API error
            let message = 'An error occurred during registration';

            if (error.response?.data) {
                // If the API returns a structured HTML error (which shouldn't happen for JSON API but good fallback)
                if (typeof error.response.data === 'string' && error.response.data.includes('<!DOCTYPE html>')) {
                    message = 'Server returned an invalid response. Please try again later.';
                }
                // Handle FreeAPI specific error structure
                else if (error.response.data.message) {
                    message = error.response.data.message;

                    // Append specific validation errors if available
                    if (error.response.data.errors && Array.isArray(error.response.data.errors) && error.response.data.errors.length > 0) {
                        const validationErrors = error.response.data.errors
                            .map((err: any) => Object.values(err)[0]) // Extract value from { field: "message" }
                            .join('\n');
                        if (validationErrors) {
                            message += `\n${validationErrors}`;
                        }
                    }
                }
            } else if (error.message) {
                message = error.message;
            }

            Toast.show({
                type: 'error',
                text1: 'Registration Failed',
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
                        contentContainerClassName="flex-grow justify-center px-6 py-6"
                        showsVerticalScrollIndicator={false}
                    >
                        {/* Header Section */}
                        <View className="items-center mb-8">
                            <Text className="text-3xl font-black text-gray-900 tracking-tight text-center">
                                Create Account
                            </Text>
                            <Text className="text-gray-500 text-lg font-medium mt-2 text-center max-w-[80%]">
                                Join us to start your learning journey
                            </Text>
                        </View>

                        {/* Form Section */}
                        <View className="bg-white rounded-3xl p-1 mb-6">
                            <View className="gap-y-4">
                                <Input
                                    label="Email Address"
                                    placeholder="e.g. john@example.com"
                                    value={email}
                                    onChangeText={(text) => {
                                        setEmail(text);
                                        if (errors.email) setErrors({ ...errors, email: '' });
                                    }}
                                    error={errors.email}
                                    keyboardType="email-address"
                                    autoCapitalize="none"
                                    autoCorrect={false}
                                    leftIcon="mail-outline"
                                />

                                <Input
                                    label="Username"
                                    placeholder="Choose a unique username"
                                    value={username}
                                    onChangeText={(text) => {
                                        setUsername(text);
                                        if (errors.username) setErrors({ ...errors, username: '' });
                                    }}
                                    error={errors.username}
                                    autoCapitalize="none"
                                    autoCorrect={false}
                                    leftIcon="person-outline"
                                />

                                <Input
                                    label="Password"
                                    placeholder="At least 6 characters"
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

                                <Input
                                    label="Confirm Password"
                                    placeholder="Repeat your password"
                                    value={confirmPassword}
                                    onChangeText={(text) => {
                                        setConfirmPassword(text);
                                        if (errors.confirmPassword) setErrors({ ...errors, confirmPassword: '' });
                                    }}
                                    error={errors.confirmPassword}
                                    secureTextEntry
                                    autoCapitalize="none"
                                    leftIcon="shield-checkmark-outline"
                                />
                            </View>

                            <View className="mt-8">
                                <Button
                                    title="Create Account"
                                    onPress={handleRegister}
                                    isLoading={isLoading}
                                    size="md"
                                    className="rounded-2xl shadow-lg shadow-primary-200"
                                />
                            </View>
                        </View>

                        {/* Login Link */}
                        <View className="flex-row justify-center items-center pb-8">
                            <Text className="text-gray-500 font-medium text-base">
                                Already have an account?{' '}
                            </Text>
                            <TouchableOpacity onPress={() => router.back()} >
                                <Text className="text-primary-600 font-bold text-base">
                                    Sign In
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </ScrollView>
                </KeyboardAvoidingView>
            </SafeAreaView>
        </View>
    );
}
