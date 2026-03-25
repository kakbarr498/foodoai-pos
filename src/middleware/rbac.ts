import { Request, Response, NextFunction } from 'express';
import Item from '../models/item';

// naive RBAC middleware: expects x-user-id and optional x-branch-id header
// For demo: if x-branch-id is present, ensure item.branchId matches.
export async function branchGuard(req: Request, res: Response, next: NextFunction) {
  const branchId = req.header('x-branch-id');
  if (!branchId) return next();
  // if route has item id param, check ownership
  const itemId = req.params.id || req.params.itemId;
  if (!itemId) return next();
  const item = await Item.findById(itemId).select('branchId').lean();
  if (!item) return res.status(404).json({ error: 'Item not found' });
  if (item.branchId !== branchId) return res.status(403).json({ error: 'Forbidden for this branch' });
  return next();
}
