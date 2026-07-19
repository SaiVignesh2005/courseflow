export type UserRole = 'student' | 'admin';

export interface User {
    _id: string;
    name?: string;
    rollNumber: string;
    email: string;
    role: UserRole;
    department?: string;
    semester?: number;
}

export interface Course {
    _id: string;
    courseCode: string;
    courseName: string;
    department: string;
    credits: number;
    capacity: number;
    allowedDepartments?: string[];
    allowedSemesters?: number[];
    students?: string[];
    waitlist?: string[];
}

export interface CourseListItem extends Course {
    seatsAvailable: number;
    isEnrolled?: boolean;
    isWaitlisted?: boolean;
    isFull?: boolean;
}

export interface LoginResponse {
    message: string;
    token: string;
    role: UserRole;
}

export interface MessageResponse {
    message: string;
}

export interface ApiErrorResponse {
    message: string;
}
