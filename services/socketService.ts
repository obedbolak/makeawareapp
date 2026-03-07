import { io, Socket } from 'socket.io-client';
import { Config } from '@/constants/Config';
import { useAuthStore } from '@/stores/authStore';

// Event types for type safety
export interface ServerToClientEvents {
  // Patient events
  'patient:created': (patient: any) => void;
  'patient:updated': (patient: any) => void;
  'patient:deleted': (patientId: string) => void;

  // Appointment events
  'appointment:created': (appointment: any) => void;
  'appointment:updated': (appointment: any) => void;
  'appointment:deleted': (appointmentId: string) => void;
  'appointment:reminder': (data: { appointmentId: string; message: string }) => void;

  // Reminder events
  'reminder:sent': (reminder: any) => void;
  'reminder:status': (data: { reminderId: string; status: string }) => void;

  // Sync events
  'sync:required': (tables: string[]) => void;
  'sync:completed': (result: { synced: number; failed: number }) => void;
  // Patient linking (when patient user connects)
  'patient:linked': (data: { patientId: string }) => void;

  // Sync data received
  'sync:data': (data: any) => void;
  'sync:result': (result: any) => void;

  // Pong response
  pong: (data: { timestamp: number }) => void;

  // General
  notification: (data: { title: string; message: string; type: string }) => void;
  error: (error: { message: string; code?: string }) => void;
}

export interface ClientToServerEvents {
  // Sync
  'sync:push': (data: { table: string; records: any[] }) => void;
  'sync:pull': (tables: string[]) => void;

  // Subscriptions
  'subscribe:patient': (patientId: string) => void;
  'unsubscribe:patient': (patientId: string) => void;

  // Rooms
  'join:role': (role: string) => void;
  'leave:role': (role: string) => void;
}

class SocketService {
  private socket: Socket<ServerToClientEvents, ClientToServerEvents> | null = null;
  private listeners: Map<string, Set<Function>> = new Map();
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;

  private currentUserRole: string | null = null; // Store role locally

  private getSocketUrl(): string {
    return Config.API_BASE_URL.replace('/api', '');
  }

  connect(token: string, userRole?: string): void {
    if (this.socket?.connected) {
      console.log('Socket already connected');
      return;
    }

    // Store role for later use
    if (userRole) {
      this.currentUserRole = userRole;
    }

    const socketUrl = this.getSocketUrl();
    console.log('🔌 Connecting to socket:', socketUrl);

    this.socket = io(socketUrl, {
      auth: { token },
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: this.maxReconnectAttempts,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      timeout: 10000,
    });

    this.setupListeners();
  }

  private setupListeners(): void {
    if (!this.socket) return;

    this.socket.on('connect', () => {
      console.log('✅ Socket connected:', this.socket?.id);
      this.reconnectAttempts = 0;

      // Join role-based room using stored role
      if (this.currentUserRole) {
        this.socket?.emit('join:role', this.currentUserRole);
      }
    });

    this.socket.on('disconnect', (reason) => {
      console.log('❌ Socket disconnected:', reason);
    });

    this.socket.on('connect_error', (error) => {
      console.error('🔴 Socket connection error:', error.message);
      this.reconnectAttempts++;

      if (this.reconnectAttempts >= this.maxReconnectAttempts) {
        console.log('Max reconnection attempts reached');
      }
    });

    this.socket.onAny((event, ...args) => {
      const eventListeners = this.listeners.get(event);
      if (eventListeners) {
        eventListeners.forEach((callback) => callback(...args));
      }
    });
  }

  disconnect(): void {
    console.log('🔌 Disconnecting socket...');

    if (this.socket) {
      // Leave role room before disconnecting
      if (this.currentUserRole) {
        try {
          this.socket.emit('leave:role', this.currentUserRole);
        } catch (e) {
          // Ignore errors when leaving room
        }
      }

      try {
        this.socket.removeAllListeners();
        this.socket.disconnect();
      } catch (e) {
        console.warn('Socket disconnect error:', e);
      }

      this.socket = null;
      this.listeners.clear();
      this.currentUserRole = null;
      console.log('🔌 Socket disconnected and cleaned up');
    }
  }

  // Subscribe to events
  on<K extends keyof ServerToClientEvents>(
    event: K,
    callback: ServerToClientEvents[K]
  ): () => void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event)!.add(callback);

    // Return unsubscribe function
    return () => {
      this.listeners.get(event)?.delete(callback);
    };
  }

  // Remove event listener
  off<K extends keyof ServerToClientEvents>(event: K, callback?: ServerToClientEvents[K]): void {
    if (callback) {
      this.listeners.get(event)?.delete(callback);
    } else {
      this.listeners.delete(event);
    }
  }

  // Emit events
  emit<K extends keyof ClientToServerEvents>(
    event: K,
    ...args: Parameters<ClientToServerEvents[K]>
  ): void {
    if (!this.socket?.connected) {
      console.warn('Socket not connected, cannot emit:', event);
      return;
    }
    this.socket.emit(event, ...args);
  }

  // Check connection status
  isConnected(): boolean {
    return this.socket?.connected ?? false;
  }

  // Get socket ID
  getSocketId(): string | undefined {
    return this.socket?.id;
  }

  // Subscribe to patient updates
  subscribeToPatient(patientId: string): void {
    this.emit('subscribe:patient', patientId);
  }

  // Unsubscribe from patient updates
  unsubscribeFromPatient(patientId: string): void {
    this.emit('unsubscribe:patient', patientId);
  }

  // Push local changes to server
  pushSync(table: string, records: any[]): void {
    this.emit('sync:push', { table, records });
  }

  // Request data from server
  pullSync(tables: string[]): void {
    this.emit('sync:pull', tables);
  }
}

// Singleton instance
export const socketService = new SocketService();
