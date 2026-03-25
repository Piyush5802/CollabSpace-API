import { Injectable } from '@nestjs/common';
import { CreateDocumentDto } from './dto/create-document.dto';
import { UpdateDocumentDto } from './dto/update-document.dto';
import { PrismaService } from 'src/prisma.service';

@Injectable()
export class DocumentsService {
  constructor(private readonly prisma: PrismaService) { }

  async create(data: { title: string; content: string; createdById: number; workspaceId: number }) {
    const document = await this.prisma.document.create({ data: data });
    if (document) {
      return document
    } else {
      throw new Error('Document not created')
    }
  }

  async findAll(workspaceId: number) {
    const documents = await this.prisma.document.findMany({ where: { workspaceId } });
    if (documents) {
      return documents
    } else {
      throw new Error('No documents found')
    }
  }

  async findOne(workspaceId: number, id: number) {
    const document = await this.prisma.document.findUnique({ where: { id, workspaceId } });
    if (document) {
      return document
    } else {
      throw new Error('Document not found')
    }
  }

  async update(id: number, updateDocumentDto: UpdateDocumentDto) {
    const existingDocument = await this.prisma.document.findUnique({ where: { id} });
    if (!existingDocument) {
      throw new Error('Document not found');
    }
    const documentVersion = await this.prisma.documentVersion.create({
      data: {
        documentId: id,
        content: existingDocument.content ?? '',
      }
    });
    if (documentVersion) {
      const document = await this.prisma.document.update({
        where: { id},
        data: updateDocumentDto
      });
      if (document) {
        return document
      } else {
        throw new Error('Document not found')
      }
    } else {
      throw new Error('Document version not created')
    }
  }

  async remove(id: number) {
    const document = await this.prisma.document.delete({
      where: { id }
    });
    if (document) {
      return document
    } else {
      throw new Error('Document not found')
    }
  }
}
