import { Component, OnInit, ViewChild, ElementRef, ChangeDetectorRef } from '@angular/core';
import { Store } from '@ngrx/store';
import { filter, take } from 'rxjs';
import { selectUser } from '../../../../store/auth/auth.selectors';
import { selectAllUsers } from '../../../../store/users/users.selectors';
import { loadAllUsers } from '../../../../store/users/users.actions';
import { loadUser } from '../../../../store/auth/auth.actions';
import { AuthUser } from '../../../../store/auth/auth.actions';
import { UserItem } from '../../../../store/users/users.actions';
import { ChatService } from '../../services/chat.service';

@Component({
  standalone: false,
  selector: 'app-chat',
  templateUrl: './chat.html',
  styleUrl: './chat.scss'
})
export class ChatComponent implements OnInit {

  @ViewChild('scrollContainer') private scrollContainer!: ElementRef;

  currentUser: AuthUser | null = null;
  currentUserName = '';
  otherUsers: UserItem[] = [];
  selectedUser: UserItem | null = null;
  messages: any[] = [];
  inputText = '';
  private room = '';

  constructor(
    private chatService: ChatService,
    private store: Store,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.store.dispatch(loadAllUsers());
    this.store.dispatch(loadUser());

    this.chatService.connect();

    // Incoming real-time message — service already emits inside NgZone
    // so Angular detects the push and re-renders immediately
    this.chatService.onMessage().subscribe((msg: any) => {
      if (msg.room === this.room) {
        this.messages.push({ ...msg, isMine: false });
        this.cdr.detectChanges();
        this.scrollToBottom();
      }
    });

    this.store.select(selectUser).pipe(filter(user => !!user), take(1)).subscribe((user) => {
      this.currentUser     = user;
      this.currentUserName = user?.name ?? '';

      this.store.select(selectAllUsers).subscribe((users) => {
        this.otherUsers = users.filter(
          u => String(u.id) !== String(this.currentUser?.id)
        );
      });
    });
  }

  goBack(): void {
    this.selectedUser = null;
    this.messages = [];
    this.room = '';
  }

  openChat(user: UserItem): void {
    this.selectedUser = user;
    this.messages = [];

    const currentId = String(this.currentUser?.id ?? '');
    const targetId  = String(user.id ?? '');
    this.room = [currentId, targetId].sort().join('_');

    this.chatService.joinRoom(currentId, targetId);

    this.chatService.loadHistory(this.room).subscribe({
      next: (history) => {
        this.messages = history.map(msg => ({
          ...msg,
          isMine: msg.user === this.currentUserName
        }));
        this.cdr.detectChanges();
        this.scrollToBottom();
      },
      error: () => {
        this.messages = [];
        this.cdr.detectChanges();
      }
    });
  }

  send(): void {
    if (!this.inputText.trim() || !this.selectedUser) return;

    const message = {
      user: this.currentUserName,
      text: this.inputText,
      time: new Date(),
      room: this.room,
      isMine: true
    };

    this.messages.push(message);
    this.chatService.sendMessage(message);
    this.inputText = '';
    this.scrollToBottom();
  }

  private scrollToBottom(): void {
    setTimeout(() => {
      if (this.scrollContainer) {
        const el = this.scrollContainer.nativeElement;
        el.scrollTop = el.scrollHeight;
      }
    }, 0);
  }
}
