import {getCourses, getCourseById, createCourse, updateCourse, deleteCourse,getEnrolledCourses,dropCourse,enrollCourse,leaveWaitlist} from '../controllers/courseController';
import authMiddleware from '../middleware/authMiddleware';
import adminMiddleware from '../middleware/adminMiddleware';

const express = require('express');
const router = express.Router();

router.get('/', authMiddleware, getCourses);
router.get('/enrolled', authMiddleware, getEnrolledCourses);
router.get('/:id', authMiddleware, getCourseById);

router.post('/', authMiddleware, adminMiddleware, createCourse);
router.post('/:id/enroll', authMiddleware, enrollCourse);

router.put('/:id', authMiddleware,adminMiddleware, updateCourse);

router.delete('/:id/drop', authMiddleware, dropCourse);
router.delete('/:id/leave-waitlist', authMiddleware, leaveWaitlist);
router.delete('/:id', authMiddleware,adminMiddleware, deleteCourse);



export default router;