import { mergeFeedData } from '../feedService';

test('mergeFeedData creates new feed when no existing', () => {
  const audit = {
    userId: 'u1',
    entityId: 'e1',
    entityType: 'Item',
    action: 'update',
    changes: [{ field: 'variants.0.sellingPrice', oldValue: 1, newValue: 2 }],
    timestamp: new Date().toISOString()
  };
  const merged = mergeFeedData(null, audit);
  expect(merged.count).toBe(1);
  expect(merged.actions).toContain('update');
});

test('mergeFeedData merges into recent existing', () => {
  const now = new Date();
  const existing = { userId: 'u1', entityId: 'e1', latest: now, actions: ['update'], summaryFields: ['variants.0.sellingPrice'], count: 1 };
  const audit = {
    userId: 'u1',
    entityId: 'e1',
    entityType: 'Item',
    action: 'update',
    changes: [{ field: 'variants.1.sellingPrice', oldValue: 1, newValue: 3 }],
    timestamp: new Date(now.getTime() + 1000).toISOString()
  };
  const merged = mergeFeedData(existing, audit);
  expect(merged.count).toBe(2);
  expect(merged.summaryFields).toContain('variants.1.sellingPrice');
});
