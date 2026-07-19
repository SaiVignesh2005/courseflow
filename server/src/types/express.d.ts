import type { Request } from 'express';
import type { Server } from 'socket.io';
import type { IUserDocument } from './user';

declare global {
    namespace Express {
        interface Request {
            user?: IUserDocument;
        }

        interface Application {
            set(key: 'io', val: Server): this;
            get(key: 'io'): Server;
        }
    }
}

export interface AuthenticatedRequest extends Request {
    user: IUserDocument;
}

export {};
