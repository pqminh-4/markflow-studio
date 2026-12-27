import { Router } from 'express';
import { store } from '../config/store';
import { requireAuth } from '../middleware/auth';

export const jobsRouter = Router();

jobsRouter.get('/', async (req, res) => {
  const typeFilter = (req.query.type as string) || 'ALL';
  const searchQuery = (req.query.q as string) || '';
  const jobs = await store.listJobs(typeFilter, searchQuery);
  res.json({ jobs });
});

jobsRouter.get('/:id', async (req, res) => {
  const job = await store.getJobById(req.params.id);
  if (!job) {
    res.status(404).json({ error: 'Không tìm thấy phiên xử lý (Job).' });
    return;
  }
  res.json({ job });
});

jobsRouter.delete('/:id', requireAuth, async (req, res) => {
  const deleted = await store.deleteJob(req.params.id);
  if (!deleted) {
    res.status(404).json({ error: 'Không tìm thấy phiên xử lý để xóa.' });
    return;
  }
  res.json({ deleted: true, id: req.params.id });
});
