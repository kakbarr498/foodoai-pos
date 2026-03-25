import { Router } from 'express';
import * as ctrl from '../controllers/variantController';
import { branchGuard } from '../middleware/rbac';
import { rollbackAudit } from '../services/auditService';

const router = Router();

router.patch('/:id', branchGuard, ctrl.updateVariant);
router.delete('/:id', branchGuard, ctrl.deleteVariant);
router.post('/bulk-update', branchGuard, ctrl.bulkUpdateVariants);

// rollback an audit entry (bonus)
router.post('/rollback/:auditId', async (req, res) => {
	try {
		const result = await rollbackAudit(req.params.auditId);
		res.json({ ok: true, result });
	} catch (err: any) {
		res.status(400).json({ error: err.message });
	}
});

export default router;
