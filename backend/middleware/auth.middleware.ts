import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { AppError } from './error.middleware';
import User from '../models/user.model';
import { getCache, setCache } from '../config/redis';

interface JwtPayload {
  userId: string;
  tenantId: string;
  role: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: any;
    }
  }
}

export async function authenticate(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AppError('No authorization token provided', 401);
    }

    const token = authHeader.substring(7);
    const secret = process.env.JWT_SECRET || 'your-secret-key';

    // Verify token
    const decoded = jwt.verify(token, secret) as JwtPayload;

    // Check cache first
    let user = await getCache(`user:${decoded.userId}`);
    
    if (!user) {
      user = await User.findById(decoded.userId);
      if (!user) {
        throw new AppError('User not found', 401);
      }
      
      // Cache user data for 5 minutes
      await setCache(`user:${decoded.userId}`, user, 300);
    }

    if (!user.isActive) {
      throw new AppError('Account is inactive', 403);
    }

    req.user = user;
    next();
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      next(new AppError('Invalid token', 401));
    } else {
      next(error);
    }
  }
}

export function authorize(roles: string[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(new AppError('Authentication required', 401));
    }

    if (!roles.includes(req.user.role)) {
      return next(new AppError('Insufficient permissions', 403));
    }

    next();
  };
}

export function tenantIsolation(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  if (!req.user) {
    return next(new AppError('Authentication required', 401));
  }

  // Extract tenantId from route params or query
  const requestedTenantId = req.params.tenantId || req.query.tenantId;

  // MSP admins can access all tenants
  if (req.user.role === 'msp-admin' || req.user.role === 'msp-tech') {
    return next();
  }

  // Other users can only access their own tenant
  if (requestedTenantId && requestedTenantId !== req.user.tenantId) {
    return next(new AppError('Access denied to this tenant', 403));
  }

  next();
}

export function generateToken(userId: string, tenantId: string, role: string): string {
  const secret = process.env.JWT_SECRET || 'your-secret-key';
  const expiresIn = process.env.JWT_EXPIRES_IN || '24h';

  return jwt.sign(
    { userId, tenantId, role },
    secret,
    { expiresIn }
  );
}

export function generateRefreshToken(userId: string): string {
  const secret = process.env.JWT_REFRESH_SECRET || 'your-refresh-secret';
  const expiresIn = process.env.JWT_REFRESH_EXPIRES_IN || '7d';

  return jwt.sign(
    { userId },
    secret,
    { expiresIn }
  );
}
