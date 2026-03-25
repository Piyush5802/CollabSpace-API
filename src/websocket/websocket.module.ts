import { Module } from '@nestjs/common';
import { WebsocketService } from './websocket.service';
import { WebsocketController } from './websocket.controller';
import { DocumentGateway } from './document/document.gateway';
import { DocumentModule } from './document/document.module';
import { DocumentsModule } from 'src/documents/documents.module';

@Module({
  controllers: [WebsocketController],
  providers: [WebsocketService, DocumentGateway],
  imports: [DocumentModule, DocumentsModule],
})
export class WebsocketModule {}
