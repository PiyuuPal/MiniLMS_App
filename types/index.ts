// User and Authentication Types
export interface User {
    _id: string;
    email: string;
    username: string;
    role: string;
    avatar?: {
        url: string;
        localPath?: string;
    };
    isEmailVerified: boolean;
    createdAt: string;
    updatedAt: string;
}

export interface LoginRequest {
    username?: string;
    email?: string;
    password: string;
}

export interface RegisterRequest {
    email: string;
    username: string;
    password: string;
    role: 'ADMIN' | 'USER';
}

export interface AuthResponse {
    success: boolean;
    data: {
        user: User;
        accessToken: string;
        refreshToken: string;
    };
    statusCode: number;
    message: string;
}

// Course and Instructor Types
export interface Instructor {
    id: string;
    login: {
        uuid: string;
    };
    name: {
        first: string;
        last: string;
        title: string;
    };
    email: string;
    picture: {
        large: string;
        medium: string;
        thumbnail: string;
    };
    location?: {
        city: string;
        country: string;
    };
}

export interface Course {
    id: number;
    title: string;
    description: string;
    category: string;
    price: number;
    discountPercentage: number;
    rating: number;
    stock: number;
    tags: string[];
    brand?: string;
    thumbnail: string;
    images: string[];
    instructor?: Instructor;
}

export interface CourseListResponse {
    success: boolean;
    data: {
        data: Course[];
        page: number;
        limit: number;
        totalPages: number;
        totalResults: number;
    };
    statusCode: number;
}

export interface InstructorListResponse {
    success: boolean;
    data: {
        data: Instructor[];
        page: number;
        limit: number;
        totalPages?: number;
    };
    statusCode: number;
}

// Bookmark Types
export interface Bookmark {
    courseId: number;
    timestamp: string;
}

// User Progress Types
export interface UserProgress {
    enrolledCourses: number;
    completedCourses: number;
    inProgressCourses: number;
    totalBookmarks: number;
}

// Storage Keys
export enum StorageKeys {
    AUTH_TOKEN = 'auth_token',
    REFRESH_TOKEN = 'refresh_token',
    USER_DATA = 'user_data',
    BOOKMARKS = 'bookmarks',
    USER_PROGRESS = 'user_progress',
    LAST_APP_OPEN = 'last_app_open',
}

// API Error Types
export interface APIError {
    message: string;
    statusCode: number;
    errors?: Record<string, string[]>;
}

// Navigation Types (Expo Router)
export type RootStackParamList = {
    '(tabs)': undefined;
    '(auth)/login': undefined;
    '(auth)/register': undefined;
    'course/[id]': { id: string };
    'webview/[courseId]': { courseId: string; title: string };
};
