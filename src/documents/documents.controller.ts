import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Request } from '@nestjs/common';
import { DocumentsService } from './documents.service';
import { CreateDocumentDto } from './dto/create-document.dto';
import { UpdateDocumentDto } from './dto/update-document.dto';
import { AuthGuard } from 'src/auth/auth.guard';
import { WorkspaceRoles } from 'src/auth/roles.decorator';
import { Role } from '@prisma/client';
import { RolesGuard } from 'src/auth/role.guard';

@Controller('documents')
export class DocumentsController {
  constructor(private readonly documentsService: DocumentsService) {}

  @Post(':id')
  @UseGuards(AuthGuard, RolesGuard)
  @WorkspaceRoles(Role.ADMIN, Role.EDITOR)
  create(@Param('id') id: string, @Body() createDocumentDto: CreateDocumentDto, @Request() req) {
    const data = { ...createDocumentDto, createdById: req.user.userId, workspaceId: +id };
    return this.documentsService.create(data);
  }

  @Get(':id')
  @UseGuards(AuthGuard, RolesGuard)
  @WorkspaceRoles(Role.ADMIN, Role.EDITOR, Role.VIEWER)
  findAll(@Param('id') id: number) {
    return this.documentsService.findAll(+id);
  }

  @Get(':id/:docId')
  @UseGuards(AuthGuard, RolesGuard)
  @WorkspaceRoles(Role.ADMIN, Role.EDITOR, Role.VIEWER)
  findOne(@Param('id') id: string, @Param('docId') docId: string) {
    return this.documentsService.findOne(+id, +docId);
  }

  @Patch(':id/:docId')
  @UseGuards(AuthGuard, RolesGuard)
  @WorkspaceRoles(Role.ADMIN, Role.EDITOR)
  update(@Param('id') id: string, @Param('docId') docId: string, @Body() updateDocumentDto: UpdateDocumentDto) {
    return this.documentsService.update(+docId, updateDocumentDto);
  }

  @Delete(':id')
  @UseGuards(AuthGuard, RolesGuard)
  @WorkspaceRoles(Role.ADMIN)
  remove(@Param('id') id: string) {
    return this.documentsService.remove(+id);
  }
}
