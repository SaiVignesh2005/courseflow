import type { Request, Response } from 'express';
import path from 'path';

const express = require('express');
const swaggerUi = require('swagger-ui-express');

const router = express.Router();
const openApiPath = path.join(__dirname, '..', 'docs', 'openapi.yaml');

router.get('/openapi.yaml', (_req: Request, res: Response) => {
    res.sendFile(openApiPath);
});

router.use('/', swaggerUi.serve);
router.get('/', swaggerUi.setup(undefined, {
    swaggerOptions: {
        url: '/api/docs/openapi.yaml'
    }
}));

export default router;
