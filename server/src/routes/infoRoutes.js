import { Router } from 'express';
import { getAppInfo } from '../controllers/infoController.js';

const router = Router();

router.get('/', getAppInfo);

export default router;
