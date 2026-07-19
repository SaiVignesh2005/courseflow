import type { Express } from 'express';
import type { Server as SocketServer } from 'socket.io';
import { createApp } from '../../app';

export function buildTestApp(): Express {
    const io = { emit: () => undefined } as unknown as SocketServer;
    return createApp({ io });
}
