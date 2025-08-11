// src/types/user.types.ts
import { BaseEntity } from './common.types';

export type UserRole = 'admin' | 'user' | 'tenant';

export interface User extends BaseEntity {
  username: string;
  email: string;
  fullName: string;
  phone?: string;
  role: UserRole;
  isActive: boolean;
  avatar?: string;
}

export interface LoginCredentials {
  username: string;
  password: string;
  remember?: boolean;
}

export interface AuthResponse {
  token: string;
  user: User;
  expiresIn: number;
}