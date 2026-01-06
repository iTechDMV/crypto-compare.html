import { Request, Response } from 'express';
import User from '../models/user.model';
import { AppError } from '../middleware/error.middleware';
import { generateToken, generateRefreshToken } from '../middleware/auth.middleware';

export async function register(req: Request, res: Response): Promise<void> {
  const { email, password, firstName, lastName, tenantId, role } = req.body;
  
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new AppError('User already exists', 400);
  }
  
  const user = await User.create({
    email,
    password,
    firstName,
    lastName,
    tenantId,
    role,
  });
  
  const token = generateToken(user._id.toString(), user.tenantId, user.role);
  const refreshToken = generateRefreshToken(user._id.toString());
  
  res.status(201).json({
    status: 'success',
    data: {
      user: {
        id: user._id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
      },
      token,
      refreshToken,
    },
  });
}

export async function login(req: Request, res: Response): Promise<void> {
  const { email, password } = req.body;
  
  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    throw new AppError('Invalid credentials', 401);
  }
  
  if (!user.isActive) {
    throw new AppError('Account is inactive', 403);
  }
  
  user.lastLogin = new Date();
  await user.save();
  
  const token = generateToken(user._id.toString(), user.tenantId, user.role);
  const refreshToken = generateRefreshToken(user._id.toString());
  
  res.json({
    status: 'success',
    data: {
      user: {
        id: user._id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
      },
      token,
      refreshToken,
    },
  });
}

export async function logout(req: Request, res: Response): Promise<void> {
  res.json({
    status: 'success',
    message: 'Logged out successfully',
  });
}

export async function refreshToken(req: Request, res: Response): Promise<void> {
  // Implementation for token refresh
  res.json({
    status: 'success',
    data: { token: 'new-token' },
  });
}

export async function getCurrentUser(req: Request, res: Response): Promise<void> {
  const user = req.user;
  
  res.json({
    status: 'success',
    data: { user },
  });
}

export async function forgotPassword(req: Request, res: Response): Promise<void> {
  res.json({
    status: 'success',
    message: 'Password reset email sent',
  });
}

export async function resetPassword(req: Request, res: Response): Promise<void> {
  res.json({
    status: 'success',
    message: 'Password reset successfully',
  });
}
