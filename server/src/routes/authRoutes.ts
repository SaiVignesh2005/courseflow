import type { Request, Response, NextFunction } from 'express';
import type { AuthProfileResponse } from '../types';
import { login } from '../controllers/authController';
import authMiddleware from '../middleware/authMiddleware';

const express = require('express');
const router = express.Router();

router.post('/login', login);

router.get('/profile', authMiddleware, (req: Request, res: Response<AuthProfileResponse>) => {
    res.json({
        message: 'Protected route accessed',
        user: req.user!
    });
});

export default router;
