import React, { memo } from 'react';
import { View, Text, Image, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Course } from '../types';
import { useRouter } from 'expo-router';

interface CourseCardProps {
    course: Course;
    isBookmarked: boolean;
    onBookmarkToggle: () => void;
}

export const CourseCard: React.FC<CourseCardProps> = memo(({ course, isBookmarked, onBookmarkToggle }) => {
    const router = useRouter();

    const handlePress = () => {
        router.push(`/course/${course.id}`);
    };

    return (
        <TouchableOpacity
            className="bg-white rounded-xl shadow-sm mb-4 overflow-hidden"
            onPress={handlePress}
            activeOpacity={0.7}
        >
            {/* Course Thumbnail */}
            <Image
                // source={{ uri: course.images?.[0] }}
                source={{ uri: 'https://picsum.photos/200/300' }}
                className="w-full h-48"
                resizeMode="cover"
            />

            {/* Bookmark Icon */}
            <TouchableOpacity
                className="absolute top-3 right-3 bg-white rounded-full p-2 shadow-md"
                onPress={(e) => {
                    e.stopPropagation();
                    onBookmarkToggle();
                }}
                activeOpacity={0.7}
            >
                <Ionicons
                    name={isBookmarked ? 'bookmark' : 'bookmark-outline'}
                    size={24}
                    color={isBookmarked ? '#2563eb' : '#6B7280'}
                />
            </TouchableOpacity>

            {/* Course Info */}
            <View className="p-4">
                {/* Category Badge */}
                <View className="bg-primary-100 self-start rounded-full px-3 py-1 mb-2">
                    <Text className="text-primary-700 text-xs font-semibold">{course.category}</Text>
                </View>

                {/* Course Title */}
                <Text className="text-lg font-bold text-gray-900 mb-2" numberOfLines={2}>
                    {course.title}
                </Text>

                {/* Course Description */}
                <Text className="text-gray-600 text-sm mb-3" numberOfLines={2}>
                    {course.description}
                </Text>

                {/* Instructor Info */}
                {course.instructor && (
                    <View className="flex-row items-center mb-3">
                        <Image
                            source={{ uri: course.instructor.picture.thumbnail }}
                            className="w-8 h-8 rounded-full mr-2"
                        />
                        <Text className="text-gray-700 text-sm">
                            {course.instructor.name.first} {course.instructor.name.last}
                        </Text>
                    </View>
                )}

                {/* Price and Rating */}
                <View className="flex-row justify-between items-center">
                    <View className="flex-row items-center">
                        <Text className="text-2xl font-bold text-primary-600">${course.price.toFixed(2)}</Text>
                        {course.discountPercentage > 0 && (
                            <View className="bg-green-100 ml-2 rounded-full px-2 py-1">
                                <Text className="text-green-700 text-xs font-bold">-{course.discountPercentage}%</Text>
                            </View>
                        )}
                    </View>
                    <View className="flex-row items-center">
                        <Ionicons name="star" size={16} color="#FBBF24" />
                        <Text className="text-gray-700 ml-1 font-medium">{course.rating.toFixed(1)}</Text>
                    </View>
                </View>
            </View>
        </TouchableOpacity>
    );
});

CourseCard.displayName = 'CourseCard';
