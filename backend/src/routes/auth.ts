import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { store } from '../config/store';
import {
  requireAuth,
  signToken,
  type AuthenticatedRequest,
} from '../middleware/auth';

export const authRouter = Router();

const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(4),
});

const registerSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(6),
  fullName: z.string().trim().min(2).max(120),
});

authRouter.post('/login', async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Email hoặc mật khẩu không hợp lệ.' });
    return;
  }

  const user = await store.findUserByEmail(parsed.data.email);
  if (!user) {
    res.status(401).json({ error: 'Tài khoản không tồn tại.' });
    return;
  }

  const valid = await bcrypt.compare(parsed.data.password, user.passwordHash);
  if (!valid) {
    res.status(401).json({ error: 'Mật khẩu không chính xác.' });
    return;
  }

  const token = signToken({
    id: user.id,
    email: user.email,
    fullName: user.fullName,
    role: user.role,
  });

  res.json({
    token,
    user: {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
      apiKey: user.apiKey,
    },
  });
});

authRouter.post('/register', async (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: 'Vui lòng nhập đầy đủ họ tên, email và mật khẩu (≥ 6 ký tự).',
    });
    return;
  }

  const existing = await store.findUserByEmail(parsed.data.email);
  if (existing) {
    res.status(409).json({ error: 'Email đã được đăng ký trước đó.' });
    return;
  }

  const passwordHash = await bcrypt.hash(parsed.data.password, 8);
  const user = await store.createUser({
    email: parsed.data.email,
    passwordHash,
    fullName: parsed.data.fullName,
  });

  const token = signToken({
    id: user.id,
    email: user.email,
    fullName: user.fullName,
    role: user.role,
  });

  res.status(201).json({
    token,
    user: {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
      apiKey: user.apiKey,
    },
  });
});

authRouter.get('/me', requireAuth, async (req: AuthenticatedRequest, res) => {
  const user = req.user ? await store.findUserById(req.user.id) : null;
  if (!user) {
    res.status(404).json({ error: 'Không tìm thấy người dùng.' });
    return;
  }
  res.json({
    user: {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
      apiKey: user.apiKey,
    },
  });
});

authRouter.post('/rotate-key', requireAuth, async (req: AuthenticatedRequest, res) => {
  if (!req.user) {
    res.status(401).json({ error: 'Yêu cầu xác thực tài khoản.' });
    return;
  }
  const apiKey = await store.rotateApiKey(req.user.id);
  if (!apiKey) {
    res.status(404).json({ error: 'Không tìm thấy tài khoản để đổi khóa.' });
    return;
  }
  res.json({ apiKey });
});
