import { SetMetadata } from '@nestjs/common';
import { userRole, Role } from '@prisma/client'

export type UserRole = userRole;
export type WorkspaceRole = Role;

export const USER_ROLES_KEY = 'userRoles';
export const WORKSPACE_ROLES_KEY = 'workspaceRoles';

export const UserRoles = (...roles: UserRole[]) => SetMetadata(USER_ROLES_KEY, roles);
export const WorkspaceRoles = (...roles: WorkspaceRole[]) => SetMetadata(WORKSPACE_ROLES_KEY, roles);

// Legacy alias for backward compatibility
export const Roles = UserRoles;
