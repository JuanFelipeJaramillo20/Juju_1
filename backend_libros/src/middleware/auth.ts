import { Request, Response, NextFunction } from 'express';
import jwt, { JwtPayload } from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'changeme';

export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    res.status(401).json({ message: 'Token no proporcionado' });
    return;
  }

  const [scheme, token] = authHeader.split(' ');
  if (scheme !== 'Bearer' || !token) {
    res.status(401).json({ message: 'Formato de token inválido' });
    return;
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);

    if (!decoded || typeof decoded === 'string') {
      res.status(401).json({ message: 'Token inválido' });
      return;
    }

    const payload = decoded as JwtPayload;

    const subValue = payload.sub;
    const userId =
      typeof subValue === 'string' ? Number(subValue) : subValue;

    if (!userId || Number.isNaN(userId)) {
      res.status(401).json({ message: 'Token inválido' });
      return;
    }

    req.userId = userId;
    next();
  } catch {
    res.status(401).json({ message: 'Token inválido o expirado' });
  }
}
