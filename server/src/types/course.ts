import type { Document, Types } from 'mongoose';

export interface ICourse {
    courseCode: string;
    courseName: string;
    department: string;
    credits: number;
    capacity: number;
    allowedDepartments: string[];
    allowedSemesters: number[];
    students: Types.ObjectId[];
    waitlist: Types.ObjectId[];
    createdAt?: Date;
    updatedAt?: Date;
}

export interface ICourseDocument extends ICourse, Document {
    _id: Types.ObjectId;
}

export interface CourseListItem extends Omit<ICourseDocument, keyof Document> {
    _id: Types.ObjectId;
    isEnrolled: boolean;
    seatsAvailable: number;
    isFull: boolean;
    isWaitlisted: boolean;
    createdAt?: Date;
    updatedAt?: Date;
}

export interface CreateCourseBody {
    courseCode: string;
    courseName: string;
    department: string;
    credits: number;
    capacity: number;
    allowedDepartments?: string[];
    allowedSemesters?: number[];
}

export type UpdateCourseBody = Partial<CreateCourseBody>;
