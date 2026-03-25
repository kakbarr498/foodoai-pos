import { Request, Response } from 'express';
import Item from '../models/item';
import { diffObjects } from '../utils/diff';
import { createAudit } from '../services/auditService';
import mongoose from 'mongoose';

export async function createVariant(req: Request, res: Response) {
  const userId = req.header('x-user-id') || 'anon';
  const itemId = req.params.itemId;
  const payload = req.body;
  const item = await Item.findById(itemId);
  if (!item) return res.status(404).json({ error: 'Item not found' });
  item.variants.push(payload as any);
  await item.save();
  const created = item.variants[item.variants.length - 1];
  await createAudit(userId as string, 'Variant', (created as any)._id.toString(), 'create', [{ field: 'variant', oldValue: null, newValue: created }]);
  res.status(201).json(created);
}

export async function updateVariant(req: Request, res: Response) {
  const userId = req.header('x-user-id') || 'anon';
  const id = req.params.id;
  // find parent item and variant
  const item = await Item.findOne({ 'variants._id': new mongoose.Types.ObjectId(id) });
  if (!item) return res.status(404).json({ error: 'Variant not found' });
  const variant = item.variants.find(v => v._id && v._id.toString() === id.toString());
  if (!variant) return res.status(404).json({ error: 'Variant not found' });
  const old = JSON.parse(JSON.stringify(variant));
  Object.assign(variant, req.body);
  await item.save();
  const changes = diffObjects(old, JSON.parse(JSON.stringify(variant)));
  if (changes.length) await createAudit(userId as string, 'Variant', id, 'update', changes);
  res.json(variant);
}

export async function deleteVariant(req: Request, res: Response) {
  const userId = req.header('x-user-id') || 'anon';
  const id = req.params.id;
  const item = await Item.findOne({ 'variants._id': new mongoose.Types.ObjectId(id) });
  if (!item) return res.status(404).json({ error: 'Variant not found' });
  const variant = item.variants.find(v => v._id && v._id.toString() === id.toString());
  if (!variant) return res.status(404).json({ error: 'Variant not found' });
  const old = JSON.parse(JSON.stringify(variant));
  // remove variant by filtering
  item.variants = item.variants.filter(v => !(v._id && v._id.toString() === id.toString())) as any;
  await item.save();
  await createAudit(userId as string, 'Variant', id, 'delete', [{ field: 'variant', oldValue: old, newValue: null }]);
  res.json({ ok: true });
}

// Bulk updates - accepts filter with variant ids or a query under an item
export async function bulkUpdateVariants(req: Request, res: Response) {
  const userId = req.header('x-user-id') || 'anon';
  const { variantIds, updates } = req.body as { variantIds?: string[]; updates: any };
  if (!variantIds || !variantIds.length) return res.status(400).json({ error: 'variantIds required' });
  const objIds = variantIds.map((v: string) => new mongoose.Types.ObjectId(v));
  const items = await Item.find({ 'variants._id': { $in: objIds } });
  const audits: any[] = [];
  for (const item of items) {
    for (const variant of item.variants) {
      if (variant._id && objIds.find((o: mongoose.Types.ObjectId) => o.equals(variant._id as any))) {
        const old = JSON.parse(JSON.stringify(variant));
        Object.assign(variant, updates);
        const changes = diffObjects(old, JSON.parse(JSON.stringify(variant)));
        if (changes.length) {
          audits.push(createAudit(userId as string, 'Variant', variant._id.toString(), 'update', changes));
        }
      }
    }
    await item.save();
  }
  await Promise.all(audits);
  res.json({ ok: true });
}
