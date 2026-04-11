import { Component, OnInit, ViewChild, ElementRef, ChangeDetectorRef } from '@angular/core';
import { Store } from '@ngrx/store';
import { debounceTime, filter, Subject, take } from 'rxjs';
import { selectUser } from '../../../../store/auth/auth.selectors';
import { selectAllUsers } from '../../../../store/users/users.selectors';
import { loadAllUsers } from '../../../../store/users/users.actions';
import { loadUser } from '../../../../store/auth/auth.actions';
import { AuthUser } from '../../../../store/auth/auth.actions';
import { UserItem } from '../../../../store/users/users.actions';
import { ChatService } from '../../services/chat.service';
import { userTyping, userStoppedTyping } from '../../../../store/typing/typing.actions';
import { selectTypingUser } from '../../../../store/typing/typing.selectors';
import { userOnline, userOffline, setOnlineUsers } from '../../../../store/online/online.actions';
import { selectIsUserOnline } from '../../../../store/online/online.selectors';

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
  typingUserName: string | null = null;    // ← "Rahul is typing..." ke liye
  private typingSubject = new Subject<string>();  // ← debounce ke liye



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
    // Apna userId register karo — valid id ho tabhi bhejo
    this.store.select(selectUser).pipe(
      filter(u => !!u && !!u.id),  // ← user aur id dono hone chahiye
      take(1)
    ).subscribe((user) => {
      const userId = String(user!.id);
      if (userId && userId !== 'undefined') {
        this.chatService.registerUser(userId);
      }
    });

    // Pehli baar — server ne online users ki poori list bheji
    this.chatService.onOnlineUsers().subscribe((data) => {
      console.log('Online users from server:', data.userIds);   // ← debug
      console.log('My userId:', String(this.currentUser?.id));  // ← debug
      this.store.dispatch(setOnlineUsers({ userIds: data.userIds }));
      this.cdr.detectChanges();  // ← dots turant update ho
    });

    // Koi naya user online aaya
    this.chatService.onUserOnline().subscribe((data) => {
      this.store.dispatch(userOnline({ userId: data.userId }));
      this.cdr.detectChanges();  // ← dot green ho turant
    });

    // Koi user offline gaya
    this.chatService.onUserOffline().subscribe((data) => {
      this.store.dispatch(userOffline({ userId: data.userId }));
      this.cdr.detectChanges();  // ← dot grey ho turant
    });

    // Doosra user type kar raha hai — NgRx store update karo
    this.chatService.onTyping().subscribe((data) => {
      this.store.dispatch(userTyping({ room: data.room, userName: data.userName }));
    });

    // Doosra user ruk gaya — NgRx store update karo
    this.chatService.onStopTyping().subscribe((data) => {
      this.store.dispatch(userStoppedTyping({ room: data.room }));
    });

    // Debounce — 1 second ruk ke stop-typing emit karo
    this.typingSubject.pipe(debounceTime(1000)).subscribe(() => {
      this.chatService.emitStopTyping(this.room);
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

    // ✅ Sahi jagah — room set hone ke baad selector lagao
    this.store.select(selectTypingUser(this.room)).subscribe((userName) => {
      this.typingUserName = userName;
      this.cdr.detectChanges();
    });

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

  onInputChange():void{
    if(!this.room) return;
    this.chatService.emitTyping(this.room, this.currentUserName);
    this.typingSubject.next('');
  }

  private scrollToBottom(): void {
    setTimeout(() => {
      if (this.scrollContainer) {
        const el = this.scrollContainer.nativeElement;
        el.scrollTop = el.scrollHeight;
      }
    }, 0);
  }
  isOnline(userId: string | number | undefined): boolean {
    if (!userId) return false;
    let result = false;
    this.store.select(selectIsUserOnline(String(userId)))
      .pipe(take(1))
      .subscribe(val => result = val);
    return result;
  }
}
