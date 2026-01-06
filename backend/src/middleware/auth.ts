import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { prisma } from '../lib/prisma';

export interface AuthRequest extends Request {
  user?: {
    id: string;
    email: string;
    role: string;
    mspId?: string;
    clientId?: string;
  };
}

export const authenticate = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');

    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const secret = process.env.JWT_SECRET || 'default-secret';
    const decoded = jwt.verify(token, secret) as {
      userId: string;
      email: string;
      role: string;
      mspId?: string;
      clientId?: string;
    };

    // Verify session exists and is valid
    const session = await prisma.session.findUnique({
      where: { token },
      include: { user: true },
    });

    if (!session || session.expiresAt < new Date()) {
      return res.status(401).json({ error: 'Invalid or expired token' });
    }

    if (!session.user.isActive) {
      return res.status(401).json({ error: 'User account is disabled' });
    }

    req.user = {
      id: session.user.id,
      email: session.user.email,
      role: session.user.role,
      mspId: session.user.mspId || undefined,
      clientId: session.user.clientId || undefined,
    };

    next();
  } catch (error) {
    return res.status(401).json({ error: 'Invalid token' });
  }
};

export const requireRole = (...allowedRoles: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Not authenticated' });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }

    next();
  };
};

export const requireMSPAccess = (req: AuthRequest, res: Response, next: NextFunction) => {
  if (!req.user) {
    return res.status(401).json({ error: 'Not authenticated' });
  }

  const mspRoles = ['SUPER_ADMIN', 'MSP_ADMIN', 'MSP_TECH', 'MSP_SALES', 'MSP_VIEWER'];
  if (!mspRoles.includes(req.user.role)) {
    return res.status(403).json({ error: 'MSP access required' });
  }

  next();
};

export const requireClientAccess = (req: AuthRequest, res: Response, next: NextFunction) => {
  if (!req.user) {
    return res.status(401).json({ error: 'Not authenticated' });
  }

  const clientRoles = ['CLIENT_ADMIN', 'CLIENT_USER', 'CLIENT_READ'];
  const mspRoles = ['SUPER_ADMIN', 'MSP_ADMIN', 'MSP_TECH'];
  
  if (![...clientRoles, ...mspRoles].includes(req.user.role)) {
    return res.status(403).json({ error: 'Client access required' });
  }

  next();
};
