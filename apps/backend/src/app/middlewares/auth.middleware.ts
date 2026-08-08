import { Injectable, NestMiddleware } from '@nestjs/common';
import type { Request, Response, NextFunction } from 'express';
import { AuthService } from '../features/auth/auth.service';

type JwtPayload = { email: string; sub: number; role?: string };
type AuthenticatedRequest = Request & { user?: JwtPayload };

const authRouteRegex = /^\/?auth\/.*/;
const healthRouteRegex = /^\/?healthz\/?$/;
/** Public page content reads (mutations still require auth). */
const publicPageContentGetRegex =
  /^\/?(home|about|programs|impact|stories|get-involved|contact)\/content\/?$/;
/** Public uploaded media. */
const publicUploadsGetRegex = /^\/?uploads\/.*/;
const publicNewsletterRegex =
  /^\/?newsletter\/(subscribe|unsubscribe\/[^/]+)\/?$/;
const publicDonationRegex = /^\/?donations\/?$/;
const publicDonationPaymentDetailsRegex = /^\/?donations\/payment-details\/?$/;
const publicFundraiserCampaignRegex = /^\/?fundraisers\/campaigns\/?$/;
const publicContactMessageRegex = /^\/?contact\/messages\/?$/;
const publicVolunteerApplicationRegex = /^\/?volunteers\/applications\/?$/;

function shouldSkipAuth(req: Request) {
  const path = req.originalUrl?.split('?')[0] ?? req.url.split('?')[0];
  if (authRouteRegex.test(path) || healthRouteRegex.test(path)) {
    return true;
  }
  // Only GET page content endpoints are public; PUT/PATCH/DELETE still need a token.
  if (req.method === 'GET' && publicPageContentGetRegex.test(path)) {
    return true;
  }
  if (req.method === 'GET' && publicUploadsGetRegex.test(path)) {
    return true;
  }
  if (
    ((req.method === 'POST' && path.endsWith('/newsletter/subscribe')) ||
      req.method === 'GET') &&
    publicNewsletterRegex.test(path)
  ) {
    return true;
  }
  if (req.method === 'POST' && publicDonationRegex.test(path)) {
    return true;
  }
  if (req.method === 'GET' && publicDonationPaymentDetailsRegex.test(path)) {
    return true;
  }
  if (req.method === 'POST' && publicContactMessageRegex.test(path)) {
    return true;
  }
  if (req.method === 'POST' && publicFundraiserCampaignRegex.test(path)) {
    return true;
  }
  if (req.method === 'POST' && publicVolunteerApplicationRegex.test(path)) {
    return true;
  }
  return false;
}

@Injectable()
export class AuthMiddleware implements NestMiddleware {
  constructor(private readonly authService: AuthService) {}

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
      (req as AuthenticatedRequest).user = decoded;

      return next();
    } catch {
      return res.status(401).json({ message: 'Invalid token' });
    }
  }
}

export default AuthMiddleware;
