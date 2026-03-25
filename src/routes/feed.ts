import { Router } from 'express';
import * as ctrl from '../controllers/feedController';

const router = Router();

router.get('/', ctrl.getActivityFeed);

export default router;
