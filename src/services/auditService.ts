import AuditLog, { IChange } from '../models/audit';
import { upsertFeedFromAudit } from './feedService';
import Item from '../models/item';

export async function createAudit(userId: string, entityType: string, entityId: string, action: string, changes: IChange[]) {
  // Synchronous write for now. Could be replaced with an async producer.
  const audit = await AuditLog.create({ userId, entityType, entityId, action, changes, timestamp: new Date() });
  // update denormalized feed (best-effort)
  try {
    await upsertFeedFromAudit(audit);
  } catch (err) {
    // don't block primary operation on feed failures
    console.error('feed upsert failed', err);
  }
  return audit;
}

// rollback an audit entry by applying inverse changes where possible
export async function rollbackAudit(auditId: string) {
  const audit = await AuditLog.findById(auditId).lean();
  if (!audit) throw new Error('Audit not found');
  if (audit.entityType === 'Item') {
    const item = await Item.findById(audit.entityId);
    if (!item) throw new Error('Item not found');
    // apply inverse changes
    for (const c of audit.changes) {
      const path = c.field.split('.');
      // very small utility: only supports top-level fields and variants array replacement
      if (path[0] === 'variants') {
        // full array replacement or specific variant fields unsupported in simple rollback
        // skip
        continue;
      } else {
        (item as any)[path[0]] = c.oldValue;
      }
    }
    await item.save();
    return item;
  }
  // variant rollback would require finding parent item and applying old values - skipping complex cases for now
  throw new Error('Rollback for this entity type not implemented');
}
