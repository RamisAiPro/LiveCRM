import { WebSocketGateway, WebSocketServer, SubscribeMessage, MessageBody, ConnectedSocket } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

@WebSocketGateway({ cors: { origin: '*' } })
export class EventsGateway {
  @WebSocketServer() server: Server;

  handleConnection(client: Socket) {
    console.log(`WS client connected: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    console.log(`WS client disconnected: ${client.id}`);
  }

  @SubscribeMessage('join')
  handleJoin(@MessageBody() data: { room: string }, @ConnectedSocket() client: Socket) {
    client.join(data.room);
    return { event: 'joined', data: data.room };
  }

  emitOrderUpdate(orgId: string, data: any) {
    this.server?.to(`org:${orgId}`).emit('order:updated', data);
  }

  emitNotification(userId: string, data: any) {
    this.server?.to(`user:${userId}`).emit('notification', data);
  }
}
