import type { IsoDate, Role } from './common';

export interface UserResponse {
  id: string;
  email: string;
  name: string | null;
  phone: string | null;
  emailVerifiedAt: IsoDate | null;
  role: Role;
  tenantId: string | null;
}

export interface CreateUserPayload {
  email: string;
  name?: string;
  phone?: string;
}

export interface UpdateUserPayload {
  email?: string;
  name?: string;
  phone?: string;
  role?: Role;
}
