import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { USER_ROLES_KEY, WORKSPACE_ROLES_KEY, UserRole, WorkspaceRole } from './roles.decorator';
import { PrismaService } from 'src/prisma.service';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector, private readonly prisma: PrismaService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const user = request.user as { userId?: number; role?: string } | undefined;

    if (!user || !user.userId) {
      return false;
    }

    // Check user roles (global permissions)
    const requiredUserRoles = this.reflector.getAllAndOverride<UserRole[]>(USER_ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (requiredUserRoles && requiredUserRoles.length > 0) {
      if (!user.role || !requiredUserRoles.includes(user.role as UserRole)) {
        return false;
      }
    }

    // Check workspace roles (context-specific permissions)
    const requiredWorkspaceRoles = this.reflector.getAllAndOverride<WorkspaceRole[]>(WORKSPACE_ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (requiredWorkspaceRoles && requiredWorkspaceRoles.length > 0) {
      const workspaceId = await this.getWorkspaceIdFromRequest(request, context);
      if (!workspaceId) {
        throw new UnauthorizedException('Workspace context required for this operation');
      }

      const membership = await this.prisma.workspaceMember.findUnique({
        where: {
          userId_workspaceId: {
            userId: user.userId,
            workspaceId: workspaceId
          }
        }
      });

      if (!membership || !requiredWorkspaceRoles.includes(membership.role)) {
        return false;
      }
    }

    return true;
  }

  private async getWorkspaceIdFromRequest(request: any, context: ExecutionContext): Promise<number | null> {
    // Try to get workspaceId from different sources
    const params = request.params;
    const body = request.body;
    const query = request.query;

    // From route params (e.g., /workspaces/:workspaceId/documents)
    if (params.id) {
      return +params.id;
    }

    // From body (e.g., document creation with workspaceId)
    if (body.workspaceId) {
      return +body.workspaceId;
    }

    // For document operations (by document ID), resolve workspace through document relation.
    // We use controller name check so this still works for routes like /documents/:id.
    const controllerName = context.getClass().name;
    if (params.docId && controllerName === 'DocumentsController') {
      return await this.getWorkspaceIdFromDocument(+params.docId);
    }

    return null;
  }

  private async getWorkspaceIdFromDocument(documentId: number): Promise<number | null> {
    try {
      const document = await this.prisma.document.findUnique({
        where: { id: documentId },
        select: { workspaceId: true }
      });
      return document?.workspaceId || null;
    } catch {
      return null;
    }
  }
}
