import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  MessageBody,
  ConnectedSocket,
} from '@nestjs/websockets';
import { DocumentsService } from 'src/documents/documents.service';
import { Server, Socket } from 'socket.io';

@WebSocketGateway({
  cors: {
    origin: '*',
  },
})
export class DocumentGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  constructor(private readonly documentsService: DocumentsService) {}

  @WebSocketServer()
  server: Server;

  // ✅ Connection logs
  handleConnection(client: Socket) {
    console.log(`✅ Connected: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    console.log(`❌ Disconnected: ${client.id}`);
  }

  // ✅ Join document room
  @SubscribeMessage('join-document')
  handleJoin(
    @ConnectedSocket() client: Socket,
    @MessageBody() documentId: string,
  ) {
    const room = documentId.toString();

    // prevent duplicate join logs
    if (!client.rooms.has(room)) {
      client.join(room);
      console.log(`📄 ${client.id} joined document ${room}`);
    }
  }

  // ✅ Leave room
  @SubscribeMessage('leave-document')
  handleLeave(
    @ConnectedSocket() client: Socket,
    @MessageBody() documentId: string,
  ) {
    const room = documentId.toString();
    client.leave(room);
    console.log(`🚪 ${client.id} left document ${room}`);
  }

  // ✅ Handle edits (core logic)
  @SubscribeMessage('edit-document')
  async handleEdit(
    @ConnectedSocket() client: Socket,
    @MessageBody()
    payload: { documentId: string; content: string },
  ) {
    try {
      const documentId = Number(payload.documentId);

      // validate id
      if (isNaN(documentId)) {
        throw new Error('Invalid documentId');
      }

      console.log(`✏️ ${client.id} editing document ${documentId}`);

      // update document via service
      const updatedDoc = await this.documentsService.update(documentId, {
        content: payload.content,
      });

      // broadcast to others
      client
        .to(documentId.toString())
        .emit('document-updated', updatedDoc);

      // optional: also send confirmation to sender
      client.emit('document-saved', updatedDoc);

    } catch (error) {
      console.error('❌ Edit error:', error.message);

      client.emit('error', {
        message: error.message || 'Something went wrong',
      });
    }
  }
}