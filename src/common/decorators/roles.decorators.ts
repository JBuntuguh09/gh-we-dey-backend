import { SetMetadata } from '@nestjs/common';
import type { User } from 'src/auth/entities/user.entity';

/** Values match Role.name in the database */
export enum UserRole {
  Admin = 'Admin',
}

export const ROLES_KEY = 'roles';

export const Roles = (...roles: UserRole[]) => SetMetadata(ROLES_KEY, roles);

export const isAdmin = (user?: Pick<User, 'role'> | null) =>
  user?.role?.name === String(UserRole.Admin);
