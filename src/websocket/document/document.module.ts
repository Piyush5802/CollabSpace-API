import { Module } from '@nestjs/common';
import { DocumentGateway } from './document.gateway';
import { DocumentsModule } from 'src/documents/documents.module';


@Module({
  imports: [DocumentsModule],
  providers: [DocumentGateway],
})
export class DocumentModule {}