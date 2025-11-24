import bcrypt from 'bcryptjs';
import jwt, { SignOptions } from 'jsonwebtoken';
import * as authRepository from './repository';
import { AuthTokens, PublicUser, User, toPublicUser } from './model';
import { logInfo, logWarn } from '../../logger';

export interface ServiceError extends Error {
  status?: number;
}

function createError(message: string, status: number): ServiceError {
  const error = new Error(message) as ServiceError;
  error.status = status;
  return error;
}

const JWT_SECRET = process.env.JWT_SECRET || 'changeme';
const JWT_EXPIRES_IN: SignOptions['expiresIn'] =
  (process.env.JWT_EXPIRES_IN as SignOptions['expiresIn']) || '1h';

function isValidEmail(email: string): boolean {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
}

export interface RegisterInput {
  email: string;
  password: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface AuthResult {
  user: PublicUser;
  tokens: AuthTokens;
}

export async function register(input: RegisterInput): Promise<AuthResult> {
  const email = input.email.trim().toLowerCase();
  const password = input.password;

  if (!isValidEmail(email)) {
    throw createError('Email inválido', 400);
  }

  if (!password || password.length < 6) {
    throw createError('La contraseña debe tener al menos 6 caracteres', 400);
  }

  const existing = await authRepository.findUserByEmail(email);
  if (existing) {
    logWarn('register_email_already_exists', { email });
    throw createError('Ya existe un usuario con este email', 409);
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await authRepository.createUser(email, passwordHash);

  logInfo('user_registered', { userId: user.id, email: user.email });

  const tokens = generateTokens(user);

  return {
    user: toPublicUser(user),
    tokens,
  };
}

export async function login(input: LoginInput): Promise<AuthResult> {
  const email = input.email.trim().toLowerCase();
  const password = input.password;

  if (!isValidEmail(email)) {
    logWarn('login_failed_invalid_email_format', { email });
    throw createError('Email o contraseña incorrectos', 401);
  }

  const user = await authRepository.findUserByEmail(email);
  if (!user) {
    logWarn('login_failed_user_not_found', { email });
    throw createError('Email o contraseña incorrectos', 401);
  }

  const isValid = await bcrypt.compare(password, user.passwordHash);
  if (!isValid) {
    logWarn('login_failed_invalid_password', { userId: user.id, email });
    throw createError('Email o contraseña incorrectos', 401);
  }

  logInfo('login_success', { userId: user.id, email });

  const tokens = generateTokens(user);

  return {
    user: toPublicUser(user),
    tokens,
  };
}

export async function getMe(userId: number): Promise<PublicUser> {
  const user = await authRepository.findUserById(userId);
  if (!user) {
    throw createError('Usuario no encontrado', 404);
  }
  return toPublicUser(user);
}

function generateTokens(user: User): AuthTokens {
  const payload = {
    sub: String(user.id),
    email: user.email,
  };

  const options: SignOptions = {
    expiresIn: JWT_EXPIRES_IN,
  };

  const accessToken = jwt.sign(payload, JWT_SECRET, options);

  return { accessToken };
}
