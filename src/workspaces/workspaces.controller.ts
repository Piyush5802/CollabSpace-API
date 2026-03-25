import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { WorkspacesService } from './workspaces.service';
import { CreateWorkspaceDto, UpdateWorkspaceDto } from './dto/create-workspace.dto';
import { AuthGuard } from 'src/auth/auth.guard';
import { Roles } from 'src/auth/roles.decorator';
import { Role } from '@prisma/client';
import { RolesGuard } from 'src/auth/role.guard';

@Controller('workspaces')
export class WorkspacesController {
  constructor(private readonly workspacesService: WorkspacesService) {}

  @Post()
  @UseGuards(AuthGuard)
  @Roles('ADMIN')
  async create(@Body() createWorkspaceDto: CreateWorkspaceDto) {
    const workspace = await this.workspacesService.create(createWorkspaceDto);
    if(workspace){
      return { status: true, data: workspace };
    }
  }

  @Get()
  @UseGuards(AuthGuard, RolesGuard)
  @Roles('ADMIN')
  async findAll() {
    const workspaces = await this.workspacesService.findAll();
    return { status: true, data: workspaces };
  }

  @Post(':id/invite')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles('ADMIN')
  async inviteUser(@Param('id') id: string, @Body() body: { userId: number, role: Role }) {
    const workspace = await this.workspacesService.inviteUser(body, +id);
    if (!workspace) {
      throw new Error('Workspace not found');
    }
    return { status: true, data: workspace };
  }

  @Get(':id/members')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles('ADMIN')
  async findOne(@Param('id') id: string) {
    try {
      const workspaceMembers = await this.workspacesService.findWorkspaceMembers(+id);
      if (!workspaceMembers) {
        throw new Error('Workspace not found');
      }
      return { status: true, data: workspaceMembers };
    } catch (error) {
      throw new Error(error.message);
    }
  }

  // @Patch(':id')
  // update(@Param('id') id: string, @Body() updateWorkspaceDto: UpdateWorkspaceDto) {
  //   return this.workspacesService.update(+id, updateWorkspaceDto);
  // }

  // @Delete(':id')
  // remove(@Param('id') id: string) {
  //   return this.workspacesService.remove(+id);
  // }
}
