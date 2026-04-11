import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

import { ChatRoutingModule } from './chat-routing-module';
import { ChatComponent } from './pages/chat/chat';

@NgModule({
  declarations: [ChatComponent],
  imports: [CommonModule, FormsModule, RouterModule, ChatRoutingModule],
})
export class ChatModule {}
