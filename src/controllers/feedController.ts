import { Request, Response } from 'express';
import AuditLog from '../models/audit';
import mongoose from 'mongoose';

// Return grouped activity feed. Group when same user + same entityId within 5 minutes.
export async function getActivityFeed(req: Request, res: Response) {
  const page = Math.max(1, parseInt((req.query.page as string) || '1'));
  const limit = Math.min(100, parseInt((req.query.limit as string) || '20'));
  const skip = (page - 1) * limit;

  // fetch recent audits
  const audits = await AuditLog.find().sort({ timestamp: -1 }).skip(skip).limit(limit * 2).lean();

  // simple in-memory grouping: collapse consecutive items for same user+entity within 5m
  const groups: any[] = [];
  for (const a of audits) {
    const last = groups.length ? groups[groups.length - 1] : null;
    if (last && last.userId === a.userId && last.entityId === a.entityId && ((last.latestTs.getTime() - new Date(a.timestamp).getTime()) <= 5 * 60 * 1000)) {
      // merge
      last.events.push(a);
      if (new Date(a.timestamp) < last.earliestTs) last.earliestTs = new Date(a.timestamp);
      if (new Date(a.timestamp) > last.latestTs) last.latestTs = new Date(a.timestamp);
    } else {
      groups.push({ userId: a.userId, entityId: a.entityId, events: [a], earliestTs: new Date(a.timestamp), latestTs: new Date(a.timestamp) });
    }
  }

  // map to feed entries
  const feed = groups.slice(0, limit).map(g => {
    // produce a short message
    const actions = Array.from(new Set(g.events.map((e: any) => e.action))).join(', ');
    const summaryFields = g.events.flatMap((e: any) => e.changes.map((c: any) => c.field));
    const summary = Array.from(new Set(summaryFields)).slice(0, 5).join(', ');
    return {
      userId: g.userId,
      entityId: g.entityId,
      actions,
      summary,
      count: g.events.length,
      earliest: g.earliestTs,
      latest: g.latestTs,
      events: g.events
    };
  });

  res.json({ page, limit, items: feed });
}
