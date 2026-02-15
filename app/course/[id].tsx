import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    ScrollView,
    Image,
    ActivityIndicator,
    TouchableOpacity,
    Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Course } from '../../types';
import { coursesApi } from '../../services/api/courses.api';
import { Button } from '../../components/Button';
import { useBookmarks } from '../../hooks/useBookmarks';
import { AppStorageService } from '../../services/storage.service';
import { StorageKeys, UserProgress } from '../../types';

export default function CourseDetailsScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const router = useRouter();
    const [course, setCourse] = useState<Course | null>(null);
    console.log(id, '----id---', course, '---course---');
    const [isLoading, setIsLoading] = useState(true);
    const { isBookmarked, toggleBookmark } = useBookmarks();
    const [isEnrolled, setIsEnrolled] = useState(false);

    useEffect(() => {
        loadCourse();
    }, [id]);

    const loadCourse = async () => {
        try {
            setIsLoading(true);
            const courseData = await coursesApi.getCourseById(Number(id));
            if (courseData) {
                setCourse(courseData);
            } else {
                Alert.alert('Error', 'Course not found');
                router.back();
            }
        } catch (error) {
            Alert.alert('Error', 'Failed to load course details');
            router.back();
        } finally {
            setIsLoading(false);
        }
    };

    const handleEnroll = async () => {
        if (!course) return;

        try {
            // Update enrollment status
            setIsEnrolled(true);

            // Update user progress
            const progress = await AppStorageService.getItem<UserProgress>(StorageKeys.USER_PROGRESS) || {
                enrolledCourses: 0,
                completedCourses: 0,
                inProgressCourses: 0,
                totalBookmarks: 0,
            };

            await AppStorageService.setItem(StorageKeys.USER_PROGRESS, {
                ...progress,
                enrolledCourses: progress.enrolledCourses + 1,
                inProgressCourses: progress.inProgressCourses + 1,
            });

            Alert.alert(
                'Enrolled Successfully!',
                'You have been enrolled in this course. Start learning now!',
                [
                    {
                        text: 'Start Learning',
                        onPress: () => router.push(`/webview/${course.id}?title=${encodeURIComponent(course.title)}`),
                    },
                    { text: 'OK' },
                ]
            );
        } catch (error) {
            Alert.alert('Error', 'Failed to enroll in course');
        }
    };

    if (isLoading) {
        return (
            <SafeAreaView className="flex-1 bg-white items-center justify-center">
                <ActivityIndicator size="large" color="#2563eb" />
                <Text className="text-gray-600 mt-4">Loading course...</Text>
            </SafeAreaView>
        );
    }

    if (!course) {
        return (
            <SafeAreaView className="flex-1 bg-white items-center justify-center">
                <Text className="text-gray-600">Course not found</Text>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView className="flex-1 bg-white">
            <ScrollView showsVerticalScrollIndicator={false}>
                {/* Course Image */}
                <Image source={{ uri: course.thumbnail }} className="w-full h-64" resizeMode="cover" />

                {/* Course Content */}
                <View className="p-6">
                    {/* Category Badge */}
                    <View className="bg-primary-100 self-start rounded-full px-4 py-2 mb-3">
                        <Text className="text-primary-700 text-sm font-semibold">{course.category}</Text>
                    </View>

                    {/* Course Title */}
                    <Text className="text-3xl font-bold text-gray-900 mb-3">{course.title}</Text>

                    {/* Rating and Price */}
                    <View className="flex-row items-center justify-between mb-4">
                        <View className="flex-row items-center">
                            <Ionicons name="star" size={20} color="#FBBF24" />
                            <Text className="text-gray-700 ml-1 font-medium text-lg">{course.rating.toFixed(1)}</Text>
                            <Text className="text-gray-500 ml-1">({course.stock} reviews)</Text>
                        </View>
                        <View className="flex-row items-center">
                            <Text className="text-3xl font-bold text-primary-600">${course.price.toFixed(2)}</Text>
                            {course.discountPercentage > 0 && (
                                <View className="bg-green-100 ml-2 rounded-full px-3 py-1">
                                    <Text className="text-green-700 text-sm font-bold">-{course.discountPercentage}%</Text>
                                </View>
                            )}
                        </View>
                    </View>

                    {/* Instructor Info */}
                    {course.instructor && (
                        <View className="bg-gray-50 rounded-xl p-4 mb-4">
                            <Text className="text-gray-900 font-semibold mb-3">Instructor</Text>
                            <View className="flex-row items-center">
                                <Image
                                    source={{ uri: course.instructor.picture.large }}
                                    className="w-16 h-16 rounded-full"
                                />
                                <View className="ml-4 flex-1">
                                    <Text className="text-lg font-bold text-gray-900">
                                        {course.instructor.name.title} {course.instructor.name.first}{' '}
                                        {course.instructor.name.last}
                                    </Text>
                                    <Text className="text-gray-600">{course.instructor.email}</Text>
                                    {course.instructor.location && (
                                        <Text className="text-gray-500 text-sm mt-1">
                                            {course.instructor.location.city}, {course.instructor.location.country}
                                        </Text>
                                    )}
                                </View>
                            </View>
                        </View>
                    )}

                    {/* Description */}
                    <View className="mb-4">
                        <Text className="text-xl font-bold text-gray-900 mb-3">About this course</Text>
                        <Text className="text-gray-700 leading-6">{course.description}</Text>
                    </View>

                    {/* Tags */}
                    {course.tags.length > 0 && (
                        <View className="mb-6">
                            <Text className="text-xl font-bold text-gray-900 mb-3">Tags</Text>
                            <View className="flex-row flex-wrap">
                                {course.tags.map((tag, index) => (
                                    <View key={index} className="bg-gray-100 rounded-full px-3 py-1 mr-2 mb-2">
                                        <Text className="text-gray-700">{tag}</Text>
                                    </View>
                                ))}
                            </View>
                        </View>
                    )}

                    {/* Action Buttons */}
                    <View className="flex-row space-x-3 mb-6">
                        <Button
                            title={isEnrolled ? 'Continue Learning' : 'Enroll Now'}
                            onPress={handleEnroll}
                            size="lg"
                            className="flex-1 mr-3"
                        />
                        <TouchableOpacity
                            className="bg-gray-100 rounded-lg px-6 py-3 items-center justify-center"
                            onPress={() => toggleBookmark(course.id)}
                        >
                            <Ionicons
                                name={isBookmarked(course.id) ? 'bookmark' : 'bookmark-outline'}
                                size={28}
                                color={isBookmarked(course.id) ? '#2563eb' : '#6B7280'}
                            />
                        </TouchableOpacity>
                    </View>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}
