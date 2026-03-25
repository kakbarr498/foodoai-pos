# FoodoAI POS - Backend Take Home

This repository contains a TypeScript + Node.js + MongoDB reference implementation for the Food Ordering POS take-home assignment.

Features
- CRUD for Items and Variants
- Variant properties (key-value)
- Bulk updates across variants
- Audit logging for create/update/delete with old->new values
- Activity feed with grouping (same user, same item, 5-minute window) and pagination

Tech
- Node.js + Express
- TypeScript
- MongoDB (Mongoose)

Getting started
1. copy `.env.example` to `.env` and edit MONGODB_URI
2. npm install
3. npm run dev

API (summary)
- POST /items
- GET /items
- PATCH /items/:id
- DELETE /items/:id
- POST /items/:id/variants
- PATCH /variants/:id
- DELETE /variants/:id
- POST /variants/bulk-update
- GET /activity-feed?page=1&limit=20

Examples

Create item:
{
	"name": "Chicken Burger",
	"brand": "Fudo",
	"category": "Burger",
	"productCode": "CB-001",
	"branchId": "branch-1",
	"variants": []
}

Create variant:
POST /items/{itemId}/variants
{
	"name": "L",
	"sellingPrice": 5.99,
	"costPrice": 3.00,
	"quantity": 10,
	"properties": { "Size": "L" }
}

Discussion & Trade-offs

Synchronous vs asynchronous audit logging
- Synchronous: simpler, guarantees audit entry exists when API returns success. But increases latency and couples write path to audit store.
- Asynchronous: write to a durable queue (e.g., Kafka) and process logs off the request path. Lower latency and better scalability. This implementation uses synchronous writes for simplicity but the code separates audit creation so it can be replaced by an async producer.

Storage vs readability of logs
- Store logs as structured documents capturing changed attributes (old/new). This improves machine readability and enables rollbacks. For human readability, a pre-computed message field can be added.

Scalability
- Use separate collections for events and read-optimized activity feed.
- Indexes on timestamp, user, item to support feed queries and grouping.
- Consider sharding or time-partitioning for high-volume systems.

Bonus ideas implemented later
- Rollback: can be implemented by replaying audit entries in reverse.
- Event-driven: replace synchronous audit insertion with publishing to a message broker.

Next steps / improvements
- Add tests, RBAC checks for branch-level isolation, and more advanced feed grouping strategies.

New additions in this branch
- Denormalized feed collection with `src/models/feed.ts` and `src/services/feedService.ts`.
- RBAC middleware `src/middleware/rbac.ts` which enforces `x-branch-id` on item/variant routes.
- Rollback endpoint: `POST /variants/rollback/:auditId` (simple rollback for Item-level fields) wired in `src/routes/variants.ts`.
- Small unit test for `diffObjects` in `src/utils/__tests__/diff.test.ts`.

How to run tests (if you want to install jest):
1. npm install --save-dev jest @types/jest ts-jest
2. npx jest --passWithNoTests

