import { inject, Injectable, NgZone } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { io, Socket } from 'socket.io-client';

@Injectable({
  providedIn: 'root',
})
export class ChatService {
  private socket!: Socket;
  private ngZone = inject(NgZone);
  private http = inject(HttpClient);
  private pendingRoom: { currentUserId: string; targetUserId: string } | null = null;

  connect(): void {
    const host = typeof window !== 'undefined' ? window.location.hostname : 'localhost';
    this.socket = io(`http://${host}:3000`);

    this.socket.on('connect', () => {
      if (this.pendingRoom) {
        this.socket.emit('join-room', this.pendingRoom);
        this.pendingRoom = null;
      }
    });
  }

  joinRoom(currentUserId: string, targetUserId: string): void {
    if (this.socket.connected) {
      this.socket.emit('join-room', { currentUserId, targetUserId });
    } else {
      this.pendingRoom = { currentUserId, targetUserId };
    }
  }

  // ngZone.run() wraps observer.next() so the emission enters Angular's zone
  // at the SOURCE — every subscriber automatically gets in-zone events
  // without the component needing to know about NgZone at all
  onMessage(): Observable<any> {
    return new Observable((observer) => {
      this.socket.on('chat', (msg: any) => {
        this.ngZone.run(() => observer.next(msg));
      });
    });
  }

  onHistory(): Observable<any[]> {
    return new Observable((observer) => {
      this.socket.on('chat-history', (history: any[]) => {
        this.ngZone.run(() => observer.next(history));
      });
    });
  }

  sendMessage(message: { user: string; text: string; time: Date; room: string }): void {
    this.socket.emit('chat', message);
  }

  loadHistory(room: string): Observable<any[]> {
    const host = typeof window !== 'undefined' ? window.location.hostname : 'localhost';
    return this.http.get<any[]>(`http://${host}:3000/messages/${room}`);
  }
  emitTyping(room: string, userName: string) {
    this.socket.emit('typing', { room, userName })
  }

  emitStopTyping(room: string) {
    this.socket.emit('stop-typing', { room })
  }
  onTyping(): Observable<{ room: string; userName: string }> {
    return new Observable((observer) => {
      this.socket.on('typing', (data) => {
        this.ngZone.run(() => observer.next(data));
      });
    });
  }

  // Doosra user ruk gaya — suno
  onStopTyping(): Observable<{ room: string }> {
    return new Observable((observer) => {
      this.socket.on('stop-typing', (data) => {
        this.ngZone.run(() => observer.next(data));
      });
    });
  }
  registerUser(userId: string): void {
    this.socket.emit('register', { userId });
  }

  onUserOnline(): Observable<{ userId: string }> {
    return new Observable((observer) => {
      this.socket.on('user-online', (data) => {
        this.ngZone.run(() => observer.next(data));
      });
    });
  }

  onUserOffline(): Observable<{ userId: string }> {
    return new Observable((observer) => {
      this.socket.on('user-offline', (data) => {
        this.ngZone.run(() => observer.next(data));
      });
    });
  }

  onOnlineUsers(): Observable<{ userIds: string[] }> {
    return new Observable((observer) => {
      this.socket.on('online-users', (data) => {
        this.ngZone.run(() => observer.next(data));
      });
    });
  }
}
