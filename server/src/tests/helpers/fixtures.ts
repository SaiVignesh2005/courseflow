import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import type { UserRole } from '../../types';
import User from '../../models/User';
import Course from '../../models/Course';

let counter = 0;
function nextId(): number {
    counter += 1;
    return counter;
}

export interface CreateUserOptions {
    rollNumber?: string;
    email?: string;
    password?: string;
    role?: UserRole;
    department?: string;
    semester?: number;
    name?: string;
}

export async function createUser(options: CreateUserOptions = {}) {
    const n = nextId();
    const plainPassword = options.password ?? 'password123';
    const hashedPassword = await bcrypt.hash(plainPassword, 4);

    const user = await User.create({
        name: options.name ?? `Test User ${n}`,
        rollNumber: options.rollNumber ?? `ROLL${n}`,
        email: options.email ?? `user${n}@test.com`,
        password: hashedPassword,
        role: options.role ?? 'student',
        department: options.department ?? 'CSE',
        semester: options.semester ?? 4
    });

    return { user, plainPassword };
}

export function signToken(user: { _id: unknown; role: string }): string {
    return jwt.sign(
        { id: user._id, role: user.role },
        process.env.JWT_SECRET as string,
        { expiresIn: '1h' }
    );
}

export interface CreateCourseOptions {
    courseCode?: string;
    courseName?: string;
    department?: string;
    credits?: number;
    capacity?: number;
    allowedDepartments?: string[];
    allowedSemesters?: number[];
}

export async function createCourse(options: CreateCourseOptions = {}) {
    const n = nextId();
    return Course.create({
        courseCode: options.courseCode ?? `CSE${n}`,
        courseName: options.courseName ?? `Test Course ${n}`,
        department: options.department ?? 'CSE',
        credits: options.credits ?? 3,
        capacity: options.capacity ?? 2,
        allowedDepartments: options.allowedDepartments ?? [],
        allowedSemesters: options.allowedSemesters ?? []
    });
}
