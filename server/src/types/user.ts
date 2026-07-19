import type { Document, Types } from 'mongoose';

export type UserRole = 'student' | 'admin';

export interface IUser {
    name?: string;
    rollNumber: string;
    email: string;
    password: string;
    role: UserRole;
    department?: string;
    semester?: number;
}

export interface IUserDocument extends IUser, Document {
    _id: Types.ObjectId;
    id: string;
}

export type UserProfile = Omit<IUser, 'password'> & {
    _id: Types.ObjectId;
};
