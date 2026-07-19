import type { Request, Response, NextFunction } from 'express';
import type { LoginRequest, LoginResponse, ApiErrorResponse } from '../types';
import User from '../models/User';

const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const login = async (
    req: Request<Record<string, never>, LoginResponse | ApiErrorResponse, LoginRequest>,
    res: Response<LoginResponse | ApiErrorResponse>,
    next: NextFunction
): Promise<void> => {
    try {
        const { rollNumber, password } = req.body;
        const user = await User.findOne({ rollNumber });
        if (!user) {
            res.status(404).json({ message: 'User not found' });
            return;
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            res.status(401).json({ message: 'Invalid credentials' });
            return;
        }

        const token = jwt.sign(
            { id: user._id, role: user.role },
            process.env.JWT_SECRET as string,
            { expiresIn: '7d' }
        );

        res.status(200).json({
            message: 'Login successful',
            token,
            role: user.role
        });
    } catch (err) {
        next(err);
    }
};

export { login };
