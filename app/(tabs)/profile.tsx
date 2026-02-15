import React, { useState, useEffect } from 'react';
import { ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useAuth } from '../../contexts/AuthContext';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import {
    Box,
    VStack,
    HStack,
    Text,
    Avatar,
    AvatarFallbackText,
    AvatarImage,
    Button,
    ButtonText,
    ButtonIcon,
    Heading,
    Divider,
    Icon,
    Center,
    Spinner,
    Pressable,
} from '@gluestack-ui/themed';
import {
    LogOut,
    Camera,
    BookOpen,
    Trophy,
    Award,
    User as UserIcon,
    Settings,
    ChevronRight,
    Shield,
    HelpCircle
} from 'lucide-react-native';
import Toast from 'react-native-toast-message';
import { AppStorageService } from '../../services/storage.service';
import { StorageKeys, UserProgress } from '../../types';

export default function ProfileScreen() {
    const { user, signOut, updateAvatar } = useAuth();
    const router = useRouter();
    const [isUploading, setIsUploading] = useState(false);
    const [stats, setStats] = useState<UserProgress>({
        enrolledCourses: 0,
        completedCourses: 0,
        inProgressCourses: 0,
        totalBookmarks: 0
    });

    useEffect(() => {
        loadStats();
    }, []);

    const loadStats = async () => {
        try {
            const savedProgress = await AppStorageService.getItem<UserProgress>(StorageKeys.USER_PROGRESS);
            if (savedProgress) {
                setStats(savedProgress);
            }
        } catch (error) {
            console.log('Error loading stats:', error);
        }
    };

    const handleLogout = async () => {
        Alert.alert(
            'Logout',
            'Are you sure you want to logout?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Logout',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            console.log('Processing logout...');
                            await signOut();
                            Toast.show({
                                type: 'success',
                                text1: 'Logged out successfully',
                                position: 'bottom'
                            });
                        } catch (error) {
                            console.error('Logout failed:', error);
                            Toast.show({
                                type: 'error',
                                text1: 'Logout failed',
                                text2: 'Please try again',
                                position: 'bottom'
                            });
                        }
                    },
                },
            ]
        );
    };

    const pickImage = async () => {
        try {
            const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
            if (status !== 'granted') {
                Alert.alert('Permission needed', 'Please grant camera roll permissions to upload photo.');
                return;
            }

            const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ImagePicker.MediaTypeOptions.Images,
                allowsEditing: true,
                aspect: [1, 1],
                quality: 0.5,
            });

            if (!result.canceled) {
                uploadAvatar(result.assets[0].uri);
            }
        } catch (error) {
            console.error('Error picking image:', error);
            Toast.show({
                type: 'error',
                text1: 'Error picking image',
                position: 'bottom'
            });
        }
    };

    const uploadAvatar = async (uri: string) => {
        try {
            setIsUploading(true);
            console.log('Uploading avatar:', uri);
            await updateAvatar(uri);
            Toast.show({
                type: 'success',
                text1: 'Profile updated',
                position: 'bottom'
            });
        } catch (error) {
            console.error('Avatar upload failed:', error);
            Toast.show({
                type: 'error',
                text1: 'Upload failed',
                text2: 'Failed to update profile picture',
                position: 'bottom'
            });
        } finally {
            setIsUploading(false);
        }
    };

    if (!user) {
        return (
            <Center flex={1} bg="$white">
                <Spinner size="large" />
                <Text mt="$4">Loading profile...</Text>
            </Center>
        );
    }

    const ProfileOption = ({ icon, label, onPress, isDestructive = false }: any) => (
        <Pressable
            onPress={onPress}
            p="$4"
            bg="$white"
            $active-bg="$coolGray100"
            borderBottomWidth={1}
            borderColor="$coolGray100"
        >
            <HStack justifyContent="space-between" alignItems="center">
                <HStack space="md" alignItems="center">
                    <Box
                        p="$2"
                        borderRadius="$full"
                        bg={isDestructive ? '$red100' : '$primary100'}
                    >
                        <Icon
                            as={icon}
                            size="sm"
                            color={isDestructive ? '$red500' : '$primary500'}
                        />
                    </Box>
                    <Text
                        fontWeight="$medium"
                        color={isDestructive ? '$red500' : '$coolGray800'}
                    >
                        {label}
                    </Text>
                </HStack>
                <Icon as={ChevronRight} size="sm" color="$coolGray400" />
            </HStack>
        </Pressable>
    );

    return (
        <Box flex={1} bg="$coolGray50">
            <ScrollView showsVerticalScrollIndicator={false}>
                {/* Header Section */}
                <Box
                    // bg="$primary500"
                    pt="$10" pb="$20" borderTopLeftRadius="$3xl" borderTopRightRadius="$3xl">
                    <Center>
                        <Box position="relative" mb="$4">
                            <Avatar size="2xl" bgColor="$amber500" borderWidth={4} borderColor="$white">
                                <AvatarFallbackText>{user.username}</AvatarFallbackText>
                                {user.avatar?.url ? (
                                    <AvatarImage source={{ uri: user.avatar.url }} alt="Profile" />
                                ) : null}
                            </Avatar>
                            <TouchableOpacity
                                onPress={pickImage}
                                disabled={isUploading}
                                style={{
                                    position: 'absolute',
                                    bottom: 0,
                                    right: 0,
                                    backgroundColor: 'white',
                                    borderRadius: 20,
                                    padding: 8,
                                    shadowColor: '#000',
                                    shadowOffset: { width: 0, height: 2 },
                                    shadowOpacity: 0.25,
                                    shadowRadius: 3.84,
                                    elevation: 5
                                }}
                            >
                                {isUploading ? (
                                    <Spinner size="small" color="$primary500" />
                                ) : (
                                    <Icon as={Camera} size="sm" color="$primary500" />
                                )}
                            </TouchableOpacity>
                        </Box>
                        <Heading size="xl" color="$black">{user.username}</Heading>
                        <Text color="$black" fontWeight="$medium">{user.email}</Text>
                        <Box bg="$primary400" px="$3" py="$1" borderRadius="$full" mt="$2">
                            <Text color="$white" size="xs" fontWeight="$bold" textTransform="uppercase">
                                {user.role}
                            </Text>
                        </Box>
                    </Center>
                </Box>

                {/* Stats Cards */}
                <Box px="$4" marginTop={-48} mb="$6">
                    <Box bg="$white" p="$6" borderRadius="$xl" shadowColor="$black" shadowOffset={{ width: 0, height: 4 }} shadowOpacity={0.1} shadowRadius={8} elevation={4}>
                        <HStack justifyContent="space-between" alignItems="center">
                            <VStack alignItems="center" space="xs" flex={1}>
                                <Text size="2xl" fontWeight="$bold" color="$primary500">
                                    {stats.enrolledCourses || 12}
                                </Text>
                                <Text size="xs" color="$coolGray500" textTransform="uppercase" fontWeight="$bold">Enrolled</Text>
                            </VStack>
                            <Divider orientation="vertical" h="$10" bg="$coolGray200" />
                            <VStack alignItems="center" space="xs" flex={1}>
                                <Text size="2xl" fontWeight="$bold" color="$green500">
                                    {stats.completedCourses || 5}
                                </Text>
                                <Text size="xs" color="$coolGray500" textTransform="uppercase" fontWeight="$bold">Done</Text>
                            </VStack>
                            <Divider orientation="vertical" h="$10" bg="$coolGray200" />
                            <VStack alignItems="center" space="xs" flex={1}>
                                <Text size="2xl" fontWeight="$bold" color="$amber500">
                                    {stats.totalBookmarks || 850}
                                </Text>
                                <Text size="xs" color="$coolGray500" textTransform="uppercase" fontWeight="$bold">Points</Text>
                            </VStack>
                        </HStack>
                    </Box>
                </Box>

                {/* Menu Options */}
                <Box px="$4" mb="$8">
                    <Text size="sm" color="$coolGray500" fontWeight="$bold" textTransform="uppercase" mb="$2" ml="$2">
                        Account
                    </Text>
                    <Box borderRadius="$xl" overflow="hidden" shadowColor="$black" shadowOffset={{ width: 0, height: 1 }} shadowOpacity={0.05} shadowRadius={2} elevation={2}>
                        <ProfileOption icon={UserIcon} label="Personal Information" onPress={() => console.log('Edit Profile')} />
                        <ProfileOption icon={Settings} label="Preferences" onPress={() => console.log('Settings')} />
                    </Box>

                    <Text size="sm" color="$coolGray500" fontWeight="$bold" textTransform="uppercase" mt="$6" mb="$2" ml="$2">
                        Support
                    </Text>
                    <Box borderRadius="$xl" overflow="hidden" shadowColor="$black" shadowOffset={{ width: 0, height: 1 }} shadowOpacity={0.05} shadowRadius={2} elevation={2}>
                        <ProfileOption icon={HelpCircle} label="Help Center" onPress={() => console.log('Help')} />
                        <ProfileOption icon={Shield} label="Privacy & Security" onPress={() => console.log('Privacy')} />
                    </Box>

                    <Box mt="$8" borderRadius="$xl" overflow="hidden">
                        <Button
                            onPress={handleLogout}
                            bg="$white"
                            variant="outline"
                            borderColor="$red100"
                            size="xl"
                            height={56}
                        >
                            <ButtonIcon as={LogOut} color="$red500" mr="$2" />
                            <ButtonText color="$red500" fontWeight="$bold">Log Out</ButtonText>
                        </Button>
                    </Box>

                    <Center mt="$8" mb="$4">
                        <Text size="xs" color="$coolGray400">Version 1.0.0</Text>
                    </Center>
                </Box>
            </ScrollView>
        </Box>
    );
}
