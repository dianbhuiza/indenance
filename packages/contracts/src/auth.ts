import type { TenantResponse } from './tenants';
import type { IsoDate, Role } from './common';

export interface AuthUserResponse {
  id: string;
  email: string;
  name: string | null;
  phone: string | null;
  emailVerifiedAt: IsoDate | null;
  role: Role;
  tenantId: string | null;
}

export interface AuthMethodResponse {
  id: string;
  userId: string;
  provider: string;
  providerAccountId: string;
  createdAt: IsoDate;
}

export interface SessionResponse {
  user: AuthUserResponse;
  accessToken: string;
  tenant: TenantResponse | null;
  refreshToken?: string;
  isNew?: boolean;
}

export interface SessionWithRefreshResponse extends SessionResponse {
  refreshToken: string;
}

export interface ProfileResponse {
  id: string;
  email: string;
  name: string | null;
  phone: string | null;
  emailVerifiedAt: IsoDate | null;
  role: Role;
  tenant: { id: string; name: string } | null;
}

export interface RegisterResponse {
  user: AuthUserResponse;
  tenant: TenantResponse;
  authMethod: AuthMethodResponse;
}

export interface MessageResponse {
  message: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  email: string;
  password: string;
  name?: string;
  phone?: string;
}

export interface VerifyEmailPayload {
  token: string;
}

export interface RefreshTokenPayload {
  refreshToken?: string;
}

export interface UpdateMePayload {
  name?: string;
  phone?: string;
}

export interface RequestPasswordResetPayload {
  email: string;
}

export interface ResetPasswordPayload {
  token: string;
  newPassword: string;
}
