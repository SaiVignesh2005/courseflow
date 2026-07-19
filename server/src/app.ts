import type { Express, Request, Response } from 'express';
import type { Server as HttpServer } from 'http';
import type { Server as SocketServer, Socket } from 'socket.io';
import authRoutes from './routes/authRoutes';
import courseRoutes from './routes/courseRoutes';
import docsRoutes from './routes/docsRoutes';
import errorHandler from './middleware/errorMiddleware';

const express = require('express');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');

const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';

export interface CreateAppOptions {
    io?: SocketServer;
}

export function createApp(options: CreateAppOptions = {}): Express {
    const app = express();

    app.use(express.json());

    app.use(cors({
        origin: CLIENT_URL,
        credentials: true
    }));

    app.use('/api/auth', authRoutes);
    app.use('/api/courses', courseRoutes);
    app.use('/api/docs', docsRoutes);

    app.get('/', (_req: Request, res: Response) => {
        res.send('CourseFlow API is running');
    });

    if (options.io) {
        app.set('io', options.io);
    }

    app.use(errorHandler);

    return app;
}

export function createServerWithSocket(app: Express): {
    server: HttpServer;
    io: SocketServer;
} {
    const server = http.createServer(app);

    const io = new Server(server, {
        cors: {
            origin: CLIENT_URL,
            methods: ['GET', 'POST']
        }
    });

    io.on('connection', (socket: Socket) => {
        console.log(`User connected: ${socket.id}`);

        socket.on('disconnect', () => {
            console.log(`User disconnected: ${socket.id}`);
        });
    });

    app.set('io', io);

    return { server, io };
}