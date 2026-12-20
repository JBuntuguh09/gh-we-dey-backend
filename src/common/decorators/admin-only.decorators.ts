import { applyDecorators, UseGuards } from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../gaurds/jwt-auth.guard';
import { RolesGuard } from '../gaurds/roles.guard';
import { Roles, UserRole } from './roles.decorators';

/** Requires a logged-in user whose role is Admin. */
export const AdminOnly = () =>
  applyDecorators(
    UseGuards(JwtAuthGuard, RolesGuard),
    Roles(UserRole.Admin),
    ApiBearerAuth('access-token'),
  );
