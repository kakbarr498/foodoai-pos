import express, { Request, Response } from 'express';
import bodyParser from 'body-parser';
import cors from 'cors';
import './db';
import itemRouter from './routes/items';
import variantRouter from './routes/variants';
import feedRouter from './routes/feed';

const app = express();
app.use(cors());
app.use(bodyParser.json());

app.use('/items', itemRouter);
app.use('/variants', variantRouter);
app.use('/activity-feed', feedRouter);

app.get('/', (req: Request, res: Response) => res.json({ ok: true }));

export default app;
