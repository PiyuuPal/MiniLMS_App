import { useState, useEffect, useCallback } from 'react';
import { Bookmark, StorageKeys } from '../types';
import { AppStorageService } from '../services/storage.service';
import { notificationService } from '../services/notifications.service';

export const useBookmarks = () => {
    const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    // Load bookmarks on mount
    useEffect(() => {
        loadBookmarks();
    }, []);

    const loadBookmarks = async () => {
        try {
            setIsLoading(true);
            const savedBookmarks = await AppStorageService.getItem<Bookmark[]>(StorageKeys.BOOKMARKS);
            setBookmarks(savedBookmarks || []);
        } catch (error) {
            console.error('Error loading bookmarks:', error);
            setBookmarks([]);
        } finally {
            setIsLoading(false);
        }
    };

    const isBookmarked = useCallback(
        (courseId: number): boolean => {
            return bookmarks.some((bookmark) => bookmark.courseId === courseId);
        },
        [bookmarks]
    );

    const addBookmark = async (courseId: number) => {
        try {
            const newBookmark: Bookmark = {
                courseId,
                timestamp: new Date().toISOString(),
            };

            const updatedBookmarks = [...bookmarks, newBookmark];
            setBookmarks(updatedBookmarks);
            await AppStorageService.setItem(StorageKeys.BOOKMARKS, updatedBookmarks);

            // Send notification if user has 5 or more bookmarks
            if (updatedBookmarks.length >= 5 && bookmarks.length < 5) {
                await notificationService.sendBookmarkNotification(updatedBookmarks.length);
            }
        } catch (error) {
            console.error('Error adding bookmark:', error);
        }
    };

    const removeBookmark = async (courseId: number) => {
        try {
            const updatedBookmarks = bookmarks.filter((bookmark) => bookmark.courseId !== courseId);
            setBookmarks(updatedBookmarks);
            await AppStorageService.setItem(StorageKeys.BOOKMARKS, updatedBookmarks);
        } catch (error) {
            console.error('Error removing bookmark:', error);
        }
    };

    const toggleBookmark = async (courseId: number) => {
        if (isBookmarked(courseId)) {
            await removeBookmark(courseId);
        } else {
            await addBookmark(courseId);
        }
    };

    const getBookmarkedCourseIds = useCallback((): number[] => {
        return bookmarks.map((bookmark) => bookmark.courseId);
    }, [bookmarks]);

    return {
        bookmarks,
        isLoading,
        isBookmarked,
        addBookmark,
        removeBookmark,
        toggleBookmark,
        getBookmarkedCourseIds,
        bookmarkCount: bookmarks.length,
    };
};
