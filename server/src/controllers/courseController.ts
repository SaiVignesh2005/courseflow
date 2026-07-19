import type { Response, NextFunction } from 'express';
import type { AuthenticatedRequest } from '../types/express';
import type {
    CourseListItem,
    CreateCourseBody,
    MessageResponse,
    ICourseDocument
} from '../types';
import Course from '../models/Course';

const mongoose = require('mongoose');

interface HttpError extends Error {
    status?: number;
}

const getCourses = async (
    req: AuthenticatedRequest,
    res: Response<CourseListItem[]>,
    next: NextFunction
): Promise<void> => {
    try {
        const courses = await Course.find();
        const user = req.user;

        const filteredCourses = courses.filter((course: ICourseDocument) => {
            const allowedDepartments = course.allowedDepartments.length === 0 ||
                (user?.department ? course.allowedDepartments.includes(user.department) : false);
            const allowedSemesters = course.allowedSemesters.length === 0 ||
                (user?.semester !== undefined ? course.allowedSemesters.includes(user.semester) : false);
            return allowedDepartments && allowedSemesters;
        });

        const updatedCourses: CourseListItem[] = filteredCourses.map((course: ICourseDocument) => {
            const isEnrolled = Boolean(course.students?.some(
                (studentId) => studentId.toString() === user.id.toString()
            ));
            const seatsAvailable = course.capacity - (course.students ? course.students.length : 0);
            const isFull = (course.students?.length ?? 0) >= course.capacity;
            const isWaitlisted = Boolean(course.waitlist?.some(
                (studentId) => studentId.toString() === user.id.toString()
            ));

            return {
                ...course.toObject(),
                isEnrolled,
                seatsAvailable,
                isFull,
                isWaitlisted
            };
        });

        res.status(200).json(updatedCourses);
    } catch (err) {
        next(err);
    }
};

const getCourseById = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const course = await Course.findById(req.params.id);
        if (!course) {
            const error: HttpError = new Error('Course not found');
            error.status = 404;
            throw error;
        }
        res.status(200).json(course);
    } catch (err) {
        next(err);
    }
};

const createCourse = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const {
            courseCode,
            courseName,
            capacity,
            department,
            credits,
            allowedDepartments,
            allowedSemesters
        } = req.body as CreateCourseBody;

        if (!courseCode || !courseName || capacity == null || !department || credits == null) {
            const error: HttpError = new Error('All fields are required');
            error.status = 400;
            throw error;
        }

        const existingCourse = await Course.findOne({ courseCode });

        if (existingCourse) {
            const error: HttpError = new Error('Course already exists');
            error.status = 400;
            throw error;
        }

        const course = await Course.create({
            courseCode,
            courseName,
            capacity,
            department,
            credits,
            allowedDepartments: allowedDepartments ?? [],
            allowedSemesters: allowedSemesters ?? []
        });

        const io = req.app.get('io');
        io.emit('courseUpdated', course);

        res.status(201).json(course);
    } catch (err) {
        next(err);
    }
};

const updateCourse = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const course = await Course.findById(req.params.id);
        if (!course) {
            const error: HttpError = new Error('Course not found');
            error.status = 404;
            throw error;
        }

        if (req.body.capacity != null && req.body.capacity < 1) {
            const error: HttpError = new Error('Capacity must be positive');
            error.status = 400;
            throw error;
        }

        const updatedCourse = await Course.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true }
        );
        const io = req.app.get('io');
        io.emit('courseUpdated', updatedCourse);
        res.status(200).json(updatedCourse);
    } catch (err) {
        next(err);
    }
};

const deleteCourse = async (
    req: AuthenticatedRequest,
    res: Response<MessageResponse>,
    next: NextFunction
): Promise<void> => {
    try {
        const course = await Course.findById(req.params.id);
        if (!course) {
            const error: HttpError = new Error('Course not found');
            error.status = 404;
            throw error;
        }

        await Course.findByIdAndDelete(req.params.id);
        const io = req.app.get('io');
        io.emit('courseUpdated', course);
        res.status(200).json({ message: 'Course deleted successfully' });
    } catch (err) {
        next(err);
    }
};

const enrollCourse = async (
    req: AuthenticatedRequest,
    res: Response<MessageResponse>,
    next: NextFunction
): Promise<void> => {
    let session: typeof mongoose.ClientSession | undefined;

    try {
        session = await mongoose.startSession();
        session.startTransaction();

        const course = await Course.findById(req.params.id).session(session);
        if (!course) {
            await session.abortTransaction();
            await session.endSession();
            const error: HttpError = new Error('Course not found');
            error.status = 404;
            throw error;
        }

        const alreadyEnrolled = course.students && course.students.some(
            (studentId: { toString(): string }) => studentId.toString() === req.user.id.toString()
        );

        if (alreadyEnrolled) {
            await session.abortTransaction();
            await session.endSession();
            const error: HttpError = new Error('Already enrolled in this course');
            error.status = 400;
            throw error;
        }

        if (course.capacity && course.students && course.students.length >= course.capacity) {
            if (!course.waitlist) {
                course.waitlist = [];
            }

            const alreadyWaitlisted = course.waitlist.some(
                (studentId: { toString(): string }) => studentId.toString() === req.user.id.toString()
            );

            if (alreadyWaitlisted) {
                await session.abortTransaction();
                await session.endSession();
                const error: HttpError = new Error('Already in waitlist');
                error.status = 400;
                throw error;
            }

            course.waitlist.push(req.user._id);
            await course.save({ session });

            await session.commitTransaction();
            await session.endSession();

            const io = req.app.get('io');
            io.emit('courseUpdated', course);

            res.status(200).json({ message: 'Added to waitlist' });
            return;
        }

        if (!course.students) {
            course.students = [];
        }

        course.students.push(req.user._id);
        await course.save({ session });

        await session.commitTransaction();
        await session.endSession();

        const io = req.app.get('io');
        io.emit('courseUpdated', course);

        res.status(200).json({ message: 'Enrolled in course successfully' });
    } catch (err) {
        if (session?.inTransaction()) {
            await session.abortTransaction();
        }
        if (session) {
            await session.endSession();
        }
        next(err);
    }
};

const getEnrolledCourses = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const courses = await Course.find({ students: req.user.id });
        res.status(200).json(courses);
    } catch (err) {
        next(err);
    }
};

const dropCourse = async (
    req: AuthenticatedRequest,
    res: Response<MessageResponse>,
    next: NextFunction
): Promise<void> => {
    try {
        const course = await Course.findById(req.params.id);
        if (!course) {
            const error: HttpError = new Error('Course not found');
            error.status = 404;
            throw error;
        }

        const enrolled = course.students.some(
            (studentId: { toString(): string }) => studentId.toString() === req.user.id.toString()
        );

        if (!enrolled) {
            const error: HttpError = new Error('Not enrolled in this course');
            error.status = 400;
            throw error;
        }

        course.students = course.students.filter(
            (studentId: { toString(): string }) => studentId.toString() !== req.user.id.toString()
        );

        if (course.waitlist && course.waitlist.length > 0) {
            const nextStudentId = course.waitlist.shift();
            if (nextStudentId) {
                course.students.push(nextStudentId);
            }
        }

        await course.save();
        const io = req.app.get('io');
        io.emit('courseUpdated', course);
        res.status(200).json({ message: 'Dropped course successfully' });
    } catch (err) {
        next(err);
    }
};

const leaveWaitlist = async (
    req: AuthenticatedRequest,
    res: Response<MessageResponse>,
    next: NextFunction
): Promise<void> => {
    try {
        const course = await Course.findById(req.params.id);
        if (!course) {
            const error: HttpError = new Error('Course not found');
            error.status = 404;
            throw error;
        }
        const isWaitlisted = course.waitlist && course.waitlist.some(
            (studentId: { toString(): string }) => studentId.toString() === req.user.id.toString()
        );
        if (!isWaitlisted) {
            const error: HttpError = new Error('Not in waitlist for this course');
            error.status = 400;
            throw error;
        }
        course.waitlist = course.waitlist.filter(
            (studentId: { toString(): string }) => studentId.toString() !== req.user.id.toString()
        );
        await course.save();
        const io = req.app.get('io');
        io.emit('courseUpdated', course);
        res.status(200).json({ message: 'Left waitlist successfully' });
    } catch (err) {
        next(err);
    }
};

export {
    getCourses,
    getCourseById,
    createCourse,
    updateCourse,
    deleteCourse,
    getEnrolledCourses,
    dropCourse,
    enrollCourse,
    leaveWaitlist
};
