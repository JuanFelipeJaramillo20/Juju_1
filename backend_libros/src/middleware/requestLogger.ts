import { Request, Response, NextFunction } from 'express';
import { logInfo } from '../logger';

export function requestLogger(req: Request, res: Response, next: NextFunction): void {
  const start = process.hrtime.bigint();
  const { method, originalUrl } = req;
  const userId = req.userId;

  res.on('finish', () => {
    const end = process.hrtime.bigint();
    const durationMs = Number(end - start) / 1_000_000;

    logInfo('http_request', {
      method,
      url: originalUrl,
      statusCode: res.statusCode,
      durationMs,
      userId,
    });
  });

  next();
}
