import Feed from '../models/feed';

export async function upsertFeedFromAudit(audit: any) {
  // merge into existing feed item if within 5 minutes window
  const windowMs = 5 * 60 * 1000;
  const now = new Date(audit.timestamp);
  const existing = await Feed.findOne({ userId: audit.userId, entityId: audit.entityId });
  if (existing) {
    const diff = now.getTime() - existing.latest.getTime();
    if (diff <= windowMs) {
      // merge
      const actions = Array.from(new Set([...existing.actions, audit.action]));
      const fields = Array.from(new Set([...existing.summaryFields, ...(audit.changes || []).map((c: any) => c.field)]));
      existing.actions = actions;
      existing.summaryFields = fields.slice(0, 10);
      existing.count = existing.count + 1;
      existing.latest = now;
      await existing.save();
      return existing;
    }
  }
  // create new feed document
  const f = await Feed.create({
    userId: audit.userId,
    entityId: audit.entityId,
    entityType: audit.entityType,
    actions: [audit.action],
    summaryFields: (audit.changes || []).slice(0, 10).map((c: any) => c.field),
    count: 1,
    earliest: now,
    latest: now
  });
  return f;
}

// pure function that merges an existing feed object with an audit (no DB)
export function mergeFeedData(existing: any | null, audit: any, windowMs = 5 * 60 * 1000) {
  const now = new Date(audit.timestamp);
  if (existing) {
    const diff = now.getTime() - new Date(existing.latest).getTime();
    if (diff <= windowMs) {
      const actions = Array.from(new Set([...(existing.actions || []), audit.action]));
      const fields = Array.from(new Set([...(existing.summaryFields || []), ...(audit.changes || []).map((c: any) => c.field)]));
      return {
        ...existing,
        actions,
        summaryFields: fields.slice(0, 10),
        count: (existing.count || 0) + 1,
        latest: now,
      };
    }
  }
  return {
    userId: audit.userId,
    entityId: audit.entityId,
    entityType: audit.entityType,
    actions: [audit.action],
    summaryFields: (audit.changes || []).slice(0, 10).map((c: any) => c.field),
    count: 1,
    earliest: now,
    latest: now,
  };
}
