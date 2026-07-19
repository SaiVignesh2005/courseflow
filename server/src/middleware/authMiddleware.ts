import type { Request, Response, NextFunction } from 'express';
import type {
    JwtPayload,
    MessageResponse
} from '../types';

import User from '../models/User';

const jwt = require('jsonwebtoken');

type AuthenticatedRequest = Request & {
    user?: unknown;
};

const authMiddleware = async (
    req: AuthenticatedRequest,
    res: Response<MessageResponse>,
    next: NextFunction
): Promise<void> => {
    const authHeader = req.header('Authorization');

    if (!authHeader) {
        res.status(401).json({ message: 'No token, authorization denied' });
        return;
    }

    const token = authHeader.split(' ')[1];

    if (!token) {
        res.status(401).json({ message: 'Invalid token format' });
        return;
    }

    try {
        const verified = jwt.verify(
            token,
            process.env.JWT_SECRET as string
        ) as JwtPayload;

        const user = await User.findById(verified.id).select('-password');

        if (!user) {
            res.status(401).json({ message: 'User not found' });
            return;
        }

        req.user = user;
        next();
    } catch {
        res.status(401).json({ message: 'Invalid token' });
    }
};

export default authMiddleware;