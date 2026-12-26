import { Router } from 'express';
import { store } from '../config/store';

export const jobsRouter = Router();

jobsRouter.get('/', async (req, res) => {
  const typeFilter = (req.query.type as string) || 'ALL';
  const jobs = await store.listJobs(typeFilter);
  res.json({ jobs });
});
