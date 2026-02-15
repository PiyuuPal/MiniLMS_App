import { apiClient, handleApiError } from './api.client';
import { Course, CourseListResponse, Instructor, InstructorListResponse } from '../../types';

/**
 * Courses API Service
 */
export const coursesApi = {
    /**
     * Fetch courses list (using randomproducts as courses)
     */
    async getCourses(page: number = 1, limit: number = 20): Promise<Course[]> {
        try {
            const response = await apiClient.get<CourseListResponse>('/api/v1/public/randomproducts', {
                params: { page, limit },
            });

            if (response.data.success) {
                return response.data.data.data.map((product) => ({
                    ...product,
                    // Map product to course structure
                    id: product.id,
                    title: product.title,
                    description: product.description,
                    price: product.price,
                    thumbnail: product.thumbnail,
                    images: product.images,
                    rating: product.rating,
                    category: product.category,
                    discountPercentage: product.discountPercentage,
                    stock: product.stock,
                    tags: product.tags || [],
                    brand: product.brand,
                }));
            }

            return [];
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    },

    /**
     * Fetch instructors list (using randomusers as instructors)
     */
    async getInstructors(page: number = 1, limit: number = 20): Promise<Instructor[]> {
        try {
            const response = await apiClient.get<InstructorListResponse>('/api/v1/public/randomusers', {
                params: { page, limit },
            });

            if (response.data.success) {
                return response.data.data.data;
            }

            return [];
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    },

    /**
     * Fetch single course by ID
     */
    async getCourseById(id: number): Promise<Course | null> {
        try {
            // Since the API doesn't have single product endpoint, we fetch from the list
            const courses = await this.getCourses(1, 100);
            return courses.find((course) => course.id === id) || null;
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    },

    /**
     * Get courses with instructors combined
     */
    async getCoursesWithInstructors(page: number = 1, limit: number = 20): Promise<Course[]> {
        try {
            const [courses, instructors] = await Promise.all([
                this.getCourses(page, limit),
                this.getInstructors(page, limit),
            ]);

            // Assign random instructor to each course
            return courses.map((course, index) => ({
                ...course,
                instructor: instructors[index % instructors.length],
            }));
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    },

    /**
     * Search courses by query
     */
    async searchCourses(query: string): Promise<Course[]> {
        try {
            // Fetch all courses and filter locally
            const courses = await this.getCourses(1, 100);
            const lowerQuery = query.toLowerCase();

            return courses.filter(
                (course) =>
                    course.title.toLowerCase().includes(lowerQuery) ||
                    course.description.toLowerCase().includes(lowerQuery) ||
                    course.category.toLowerCase().includes(lowerQuery) ||
                    course.tags.some((tag) => tag.toLowerCase().includes(lowerQuery))
            );
        } catch (error) {
            throw new Error(handleApiError(error));
        }
    },
};
