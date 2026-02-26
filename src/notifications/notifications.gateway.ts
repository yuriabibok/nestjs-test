/**
 * CONCEPT: WebSocket Gateway
 *
 * Gateways handle WebSocket connections in NestJS.
 *
 * Key concepts:
 * - @WebSocketGateway(): marks class as a WS gateway (optionally with port, namespace, CORS)
 * - @SubscribeMessage('event'): listens for specific client events
 * - @WebSocketServer(): injects the underlying Socket.IO server
 * - @MessageBody(): extracts message data (like @Body() for HTTP)
 * - @ConnectedSocket(): injects the client socket
 *
 * Lifecycle hooks:
 * - OnGatewayInit: after gateway is initialized
 * - OnGatewayConnection: when a client connects
 * - OnGatewayDisconnect: when a client disconnects
 *
 * Guards, interceptors, and pipes all work with gateways.
 */
import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  OnGatewayInit,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Logger } from '@nestjs/common';
import { Server, Socket } from 'socket.io';
import { NotificationDto } from './dto/notification.dto';

@WebSocketGateway({
  cors: {
    origin: '*', // Configure properly in production
  },
  namespace: 'notifications',
})
export class NotificationsGateway
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect
{
  private readonly logger = new Logger(NotificationsGateway.name);

  @WebSocketServer()
  server!: Server;

  // ─── Lifecycle Hooks ───────────────────────────────────────────

  afterInit(_server: Server): void {
    this.logger.log('WebSocket Gateway initialized');
  }

  handleConnection(client: Socket): void {
    this.logger.log(`Client connected: ${client.id}`);

    // Join a user-specific room based on auth token
    // In production, validate the token first
    const userId = client.handshake.query['userId'] as string;
    if (userId) {
      client.join(`user:${userId}`);
      this.logger.log(`Client ${client.id} joined room user:${userId}`);
    }
  }

  handleDisconnect(client: Socket): void {
    this.logger.log(`Client disconnected: ${client.id}`);
  }

  // ─── Message Handlers ──────────────────────────────────────────

  /**
   * @SubscribeMessage listens for 'joinProject' events from clients.
   * Clients can join project-specific rooms for targeted notifications.
   */
  @SubscribeMessage('joinProject')
  handleJoinProject(
    @MessageBody() projectId: string,
    @ConnectedSocket() client: Socket,
  ): void {
    client.join(`project:${projectId}`);
    this.logger.log(`Client ${client.id} joined project room: ${projectId}`);
  }

  @SubscribeMessage('leaveProject')
  handleLeaveProject(
    @MessageBody() projectId: string,
    @ConnectedSocket() client: Socket,
  ): void {
    client.leave(`project:${projectId}`);
  }

  // ─── Server-side emission (called by NotificationsService) ─────

  /**
   * Send notification to a specific user via their room.
   */
  sendToUser(userId: string, notification: NotificationDto): void {
    this.server.to(`user:${userId}`).emit('notification', notification);
  }

  /**
   * Send notification to all members of a project.
   */
  sendToProject(projectId: string, notification: NotificationDto): void {
    this.server.to(`project:${projectId}`).emit('notification', notification);
  }

  /**
   * Broadcast to all connected clients.
   */
  broadcast(event: string, data: unknown): void {
    this.server.emit(event, data);
  }
}
