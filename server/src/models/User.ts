import mongoose from 'mongoose';
import type { IUser, IUserDocument } from '../types/user';

const UserSchema = new mongoose.Schema<IUser>(
    {
        name: String,
        rollNumber: {
            type: String,
            unique: true
        },
        email: {
            type: String,
            unique: true
        },
        password: String,
        role: {
            type: String,
            enum: ['student', 'admin'],
            default: 'student'
        },
        department: String,
        semester: Number,
    },
    {
        timestamps: true
    }
);

const User = mongoose.model<IUserDocument>('User', UserSchema);
export default User;
