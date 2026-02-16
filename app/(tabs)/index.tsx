import React, { useState, useEffect, useCallback } from 'react';
import {
    View,
    FlatList,
    RefreshControl,
    ActivityIndicator,
    Text,
    Alert,
    TextInput,
    TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Course } from '../../types';
import { coursesApi } from '../../services/api/courses.api';
import { CourseCard } from '../../components/CourseCard';
import { OfflineBanner } from '../../components/OfflineBanner';
import { useBookmarks } from '../../hooks/useBookmarks';

export default function CoursesScreen() {
    const [courses, setCourses] = useState<Course[]>([]);
    const [filteredCourses, setFilteredCourses] = useState<Course[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');

    const { isBookmarked, toggleBookmark } = useBookmarks();

    useEffect(() => {
        loadCourses();
    }, []);

    useEffect(() => {
        filterCourses();
    }, [searchQuery, courses]);

    const loadCourses = async () => {
        try {
            setIsLoading(true);
            const data = await coursesApi.getCoursesWithInstructors(1, 50);
            setCourses(data);
            setFilteredCourses(data);
        } catch (error) {
            Alert.alert(
                'Error Loading Courses',
                error instanceof Error ? error.message : 'Failed to load courses'
            );
        } finally {
            setIsLoading(false);
        }
    };

    const handleRefresh = async () => {
        try {
            setIsRefreshing(true);
            const data = await coursesApi.getCoursesWithInstructors(1, 50);
            setCourses(data);
        } catch (error) {
            Alert.alert(
                'Error Refreshing',
                error instanceof Error ? error.message : 'Failed to refresh courses'
            );
        } finally {
            setIsRefreshing(false);
        }
    };

    const filterCourses = () => {
        if (!searchQuery.trim()) {
            setFilteredCourses(courses);
            return;
        }

        const query = searchQuery.toLowerCase();
        const filtered = courses.filter(
            (course) =>
                course.title.toLowerCase().includes(query) ||
                course.description.toLowerCase().includes(query) ||
                course.category.toLowerCase().includes(query) ||
                course.tags.some((tag) => tag.toLowerCase().includes(query)) ||
                (course.instructor &&
                    `${course.instructor.name.first} ${course.instructor.name.last}`
                        .toLowerCase()
                        .includes(query))
        );
        setFilteredCourses(filtered);
    };

    const renderCourseItem = useCallback(
        ({ item }: { item: Course }) => (
            // console.log(item?.images[0], '------>>>>>>>'),
            <CourseCard
                course={item}
                isBookmarked={isBookmarked(item.id)}
                onBookmarkToggle={() => toggleBookmark(item.id)}
            />
        ),
        [isBookmarked, toggleBookmark]
    );

    const keyExtractor = useCallback((item: Course) => `course-${item.id}`, []);

    const handleClearSearch = () => {
        setSearchQuery('');
    };

    const ListHeaderComponent = () => (
        <View className="px-4 py-4 bg-white border-b border-gray-100">
            <View className="flex-row items-center bg-gray-50 rounded-xl px-4 py-3 border border-gray-100">
                <Ionicons name="search" size={20} color="#9CA3AF" />
                <TextInput
                    placeholder="Search courses, instructors..."
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                    className="flex-1 ml-3 text-base text-gray-900 font-medium"
                    placeholderTextColor="#9CA3AF"
                    autoCapitalize="none"
                    returnKeyType="search"
                />
                {searchQuery.length > 0 && (
                    <TouchableOpacity onPress={handleClearSearch} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                        <Ionicons name="close-circle" size={20} color="#9CA3AF" />
                    </TouchableOpacity>
                )}
            </View>
        </View>
    );

    const ListEmptyComponent = () => (
        <View className="flex-1 items-center justify-center py-20">
            <Ionicons name="search-outline" size={64} color="#D1D5DB" />
            <Text className="text-gray-500 text-lg mt-4">
                {searchQuery ? 'No courses found' : 'No courses available'}
            </Text>
        </View>
    );

    if (isLoading) {
        return (
            <SafeAreaView
                className="flex-1 bg-gray-50"
            >
                <OfflineBanner />
                <View className="flex-1 items-center justify-center">
                    <ActivityIndicator size="large" color="#2563eb" />
                    <Text className="text-gray-600 mt-4">Loading courses...</Text>
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView
            className="flex-1 bg-gray-50"
        >
            <OfflineBanner />
            <FlatList
                data={filteredCourses}
                renderItem={renderCourseItem}
                keyExtractor={keyExtractor}
                ListHeaderComponent={ListHeaderComponent}
                ListEmptyComponent={ListEmptyComponent}
                contentContainerStyle={{ padding: 16 }}
                refreshControl={
                    <RefreshControl
                        refreshing={isRefreshing}
                        onRefresh={handleRefresh}
                        tintColor="#2563eb"
                        colors={['#2563eb']}
                    />
                }
                removeClippedSubviews={true}
                maxToRenderPerBatch={10}
                windowSize={10}
                initialNumToRender={10}
                showsVerticalScrollIndicator={false}
            />
        </SafeAreaView>
    );
}
