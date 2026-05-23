import { Injectable, NestMiddleware } from '@nestjs/common';
import type { Request, Response, NextFunction } from 'express';
import { AuthService } from '../features/auth/auth.service';

type JwtPayload = { email: string; sub: number; role?: string };

const authRouteRegex = /^\/?auth\/.*/;
const healthRouteRegex = /^\/?healthz\/?$/;

function shouldSkipAuth(req: Request) {
  const path = req.originalUrl?.split('?')[0] ?? req.url.split('?')[0];
  return authRouteRegex.test(path) || healthRouteRegex.test(path);
}

@Injectable()
export class AuthMiddleware implements NestMiddleware {
  constructor(private readonly authService: AuthService) { }

  use(req: Request, res: Response, next: NextFunction) {
    if (shouldSkipAuth(req)) {
      return next();
    }

    const authHeader = req.headers['authorization'];

    if (!authHeader || Array.isArray(authHeader)) {
      return res.status(401).json({ message: 'No token provided' });
    }

    const [scheme, token] = authHeader.split(' ');

    if (scheme?.toLowerCase() !== 'bearer' || !token) {
      return res.status(401).json({ message: 'Invalid token format' });
    }

    try {
      const decoded = this.authService.verifyToken(token) as JwtPayload;

      // Optionally attach to request for downstream handlers/guards
      (req as any).user = decoded;

      return next();
    } catch {
      return res.status(401).json({ message: 'Invalid token' });
    }
  }
}

export default AuthMiddleware;
