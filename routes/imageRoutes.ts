import express from 'express';
import { serveImage } from '../controllers/imageController';

const router = express.Router();

router.get('/:imageName', serveImage);

export default router;