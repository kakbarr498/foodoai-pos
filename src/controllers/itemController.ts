import { Request, Response } from 'express';
import Item from '../models/item';
import { diffObjects } from '../utils/diff';
import { createAudit } from '../services/auditService';

export async function createItem(req: Request, res: Response) {
  const userId = req.header('x-user-id') || 'anon';
  const payload = req.body;
  const item = await Item.create(payload);
  await createAudit(userId as string, 'Item', item._id.toString(), 'create', [{ field: 'item', oldValue: null, newValue: item }]);
  res.status(201).json(item);
}

export async function updateItem(req: Request, res: Response) {
  const userId = req.header('x-user-id') || 'anon';
  const id = req.params.id;
  const payload = req.body;
  const item = await Item.findById(id);
  if (!item) return res.status(404).json({ error: 'Not found' });
  const old = item.toObject();
  Object.assign(item, payload);
  await item.save();
  const changes = diffObjects(old, item.toObject());
  if (changes.length) await createAudit(userId as string, 'Item', id, 'update', changes);
  res.json(item);
}

export async function deleteItem(req: Request, res: Response) {
  const userId = req.header('x-user-id') || 'anon';
  const id = req.params.id;
  const item = await Item.findByIdAndDelete(id);
  if (!item) return res.status(404).json({ error: 'Not found' });
  await createAudit(userId as string, 'Item', id, 'delete', [{ field: 'item', oldValue: item, newValue: null }]);
  res.json({ ok: true });
}

export async function listItems(req: Request, res: Response) {
  const items = await Item.find().limit(100);
  res.json(items);
}
