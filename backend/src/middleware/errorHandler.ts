import type { NextFunction, Request, Response } from 'express';
import multer from 'multer';
import { env } from '../config/env';

export class HttpError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      res.status(413).json({
        error: 'Tệp tải lên vượt quá dung lượng tối đa cho phép.',
        code: err.code,
      });
      return;
    }
    if (err.code === 'LIMIT_FILE_COUNT') {
      res.status(400).json({
        error: 'Số lượng tệp vượt quá giới hạn tối đa cho mỗi phiên xử lý.',
        code: err.code,
      });
      return;
    }
    res.status(400).json({
      error: `Lỗi tải tệp lên (${err.code}).`,
      code: err.code,
    });
    return;
  }

  if (err instanceof HttpError) {
    res.status(err.status).json({ error: err.message });
    return;
  }

  if (
    err instanceof SyntaxError &&
    'status' in err &&
    (err as { status?: number }).status === 400
  ) {
    res.status(400).json({ error: 'Nội dung JSON gửi lên không hợp lệ.' });
    return;
  }

  const message =
    err instanceof Error ? err.message : 'Lỗi hệ thống không xác định.';
  res.status(500).json({
    error: 'Đã xảy ra lỗi trong quá trình xử lý yêu cầu.',
    ...(env.nodeEnv !== 'production' ? { details: message } : {}),
  });
}
