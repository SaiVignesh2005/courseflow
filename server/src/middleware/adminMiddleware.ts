import type { Response, NextFunction } from 'express';
import type { AuthenticatedRequest } from '../types/express';

const adminMiddleware = (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
): void => {
    if (req.user && req.user.role === 'admin') {
        next();
    } else {
        res.status(403).json({ message: 'Access denied. Admin privileges required.' });
    }
};

export default adminMiddleware;
