import { Router } from 'express';
import * as ctrl from '../controllers/itemController';
import { branchGuard } from '../middleware/rbac';

const router = Router();

router.post('/', ctrl.createItem);
router.get('/', ctrl.listItems);
router.patch('/:id', branchGuard, ctrl.updateItem);
router.delete('/:id', branchGuard, ctrl.deleteItem);

import { createVariant } from '../controllers/variantController';

router.post('/:itemId/variants', branchGuard, createVariant);

export default router;
