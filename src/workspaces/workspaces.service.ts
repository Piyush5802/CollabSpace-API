import { Injectable } from '@nestjs/common';
import { CreateWorkspaceDto, UpdateWorkspaceDto } from './dto/create-workspace.dto';
import { PrismaService } from 'src/prisma.service';

@Injectable()
export class WorkspacesService {
  constructor(private readonly prisma: PrismaService) {}
  async create(createWorkspaceDto: CreateWorkspaceDto) {
    try {
      const workspace = await this.prisma.workspace.create({ data: createWorkspaceDto })
      if(workspace){
        return workspace
      }
    } catch (error) {
      throw new Error(error.message)
    }
  }

  async findAll() {
    try {
      const workspaces = await this.prisma.workspace.findMany()
      if(workspaces){
        return workspaces
      }
    } catch (error) {
      throw new Error(error.message)
    }
  }

  async inviteUser(body, id: number) {
    try {
      const workspace = await this.prisma.workspace.findUnique({ where: { id } })
      console.log("workspace", workspace)
      if(workspace){
        const workspaceMember = await this.prisma.workspaceMember.create({
          data: {
            userId: body.userId,
            workspaceId: id,
            role: body.role
          }
        });
        if(workspaceMember){
          return workspaceMember
        } else{
          return {status: false, message: 'User invitation failed'};
        }
      } else{
        return {status: false, message: 'Workspace not found'};
      }
    } catch (error) {
      throw new Error(error.message)
    }
  }

  async findWorkspaceMembers(id: number) {
    try {
      const workspaceMembers = await this.prisma.workspaceMember.findMany({ where: { workspaceId: id } })
      if(workspaceMembers){
        return workspaceMembers
      } else{
        return {status: false, message: 'No members found for this workspace'};
      }
    } catch (error) {
      throw new Error(error.message)
    }
  }

  async update(id: number, updateWorkspaceDto: UpdateWorkspaceDto) {
    return `This action updates a #${id} workspace`;
  }

  async remove(id: number) {
    return `This action removes a #${id} workspace`;
  }
}
