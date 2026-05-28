// Сервис для управления сообщениями (чат)

// Интерфейс сообщения
export interface Message {
  id: string;
  chatId: string;
  senderId: string;
  senderName: string;
  senderAvatar?: string;
  content: string;
  timestamp: Date;
  isRead: boolean;
  status: 'sending' | 'sent' | 'delivered' | 'read';
}

// Интерфейс чата
export interface Chat {
  id: string;
  participantId: string;
  participantName: string;
  participantAvatar?: string;
  participantTitle?: string;
  participantCompany?: string;
  messages: Message[];
  lastMessage: string;
  lastMessageTime: Date;
  unreadCount: number;
  isTyping?: boolean;
}

// Сервис для управления сообщениями
export const messagesService = {
  CHATS_STORAGE_KEY: 'alumni_chats',

  // Получить все чаты
  getAllChats(): Chat[] {
    try {
      const data = localStorage.getItem(this.CHATS_STORAGE_KEY);
      if (!data) return [];
      const chats = JSON.parse(data);
      return chats.map((chat: any) => ({
        ...chat,
        lastMessageTime: new Date(chat.lastMessageTime),
        messages: chat.messages.map((m: any) => ({
          ...m,
          timestamp: new Date(m.timestamp),
        })),
      }));
    } catch {
      return [];
    }
  },

  // Сохранить чаты
  saveChats(chats: Chat[]): void {
    localStorage.setItem(this.CHATS_STORAGE_KEY, JSON.stringify(chats));
  },

  // Получить конкретный чат
  getChat(chatId: string): Chat | undefined {
    return this.getAllChats().find(c => c.id === chatId);
  },

  // Получить чат с конкретным пользователем
  getChatByParticipant(participantId: string): Chat | undefined {
    return this.getAllChats().find(c => c.participantId === participantId);
  },

  // Создать новый чат
  createChat(participant: Omit<Chat, 'id' | 'messages' | 'lastMessage' | 'lastMessageTime' | 'unreadCount' | 'isTyping'>): Chat {
    const newChat: Chat = {
      ...participant,
      id: `chat_${Date.now()}_${Math.random().toString(36).substring(7)}`,
      messages: [],
      lastMessage: '',
      lastMessageTime: new Date(),
      unreadCount: 0,
      isTyping: false,
    };

    const chats = this.getAllChats();
    chats.unshift(newChat);
    this.saveChats(chats);

    return newChat;
  },

  // Найти или создать чат с пользователем
  getOrCreateChat(participant: { id: string; name: string; avatar?: string; title?: string; company?: string }): Chat {
    let chat = this.getChatByParticipant(participant.id);
    
    if (!chat) {
      chat = this.createChat({
        participantId: participant.id,
        participantName: participant.name,
        participantAvatar: participant.avatar,
        participantTitle: participant.title,
        participantCompany: participant.company,
      });
    }
    
    return chat;
  },

  // Удалить чат
  deleteChat(chatId: string): { success: boolean; error?: string } {
    try {
      const chats = this.getAllChats().filter(c => c.id !== chatId);
      this.saveChats(chats);
      return { success: true };
    } catch {
      return { success: false, error: 'Не удалось удалить чат' };
    }
  },

  // Отправить сообщение
  sendMessage(chatId: string, senderId: string, senderName: string, senderAvatar: string | undefined, content: string): Message {
    const newMessage: Message = {
      id: `msg_${Date.now()}_${Math.random().toString(36).substring(7)}`,
      chatId,
      senderId,
      senderName,
      senderAvatar,
      content,
      timestamp: new Date(),
      isRead: false,
      status: 'sent',
    };

    const chats = this.getAllChats();
    const chatIndex = chats.findIndex(c => c.id === chatId);
    
    if (chatIndex !== -1) {
      chats[chatIndex].messages.push(newMessage);
      chats[chatIndex].lastMessage = content;
      chats[chatIndex].lastMessageTime = new Date();
      this.saveChats(chats);
    }

    return newMessage;
  },

  // Отметить сообщения как прочитанные
  markAsRead(chatId: string, userId: string): void {
    const chats = this.getAllChats();
    const chatIndex = chats.findIndex(c => c.id === chatId);
    
    if (chatIndex !== -1) {
      chats[chatIndex].messages = chats[chatIndex].messages.map(m => 
        m.senderId !== userId ? { ...m, isRead: true, status: 'read' as const } : m
      );
      chats[chatIndex].unreadCount = 0;
      this.saveChats(chats);
    }
  },

  // Получить общее количество непрочитанных сообщений
  getTotalUnreadCount(): number {
    return this.getAllChats().reduce((sum, chat) => sum + chat.unreadCount, 0);
  },

  // Обновить статус "печатает"
  setTypingStatus(chatId: string, isTyping: boolean): void {
    const chats = this.getAllChats();
    const chatIndex = chats.findIndex(c => c.id === chatId);
    
    if (chatIndex !== -1) {
      chats[chatIndex].isTyping = isTyping;
      this.saveChats(chats);
    }
  },

  // Поиск чатов
  searchChats(query: string, chats: Chat[]): Chat[] {
    const lowerQuery = query.toLowerCase();
    return chats.filter(chat =>
      (chat.participantName?.toLowerCase() || '').includes(lowerQuery) ||
      (chat.lastMessage?.toLowerCase() || '').includes(lowerQuery)
    );
  },

  // Сортировка чатов по времени последнего сообщения
  sortChatsByTime(chats: Chat[]): Chat[] {
    return [...chats].sort((a, b) => 
      new Date(b.lastMessageTime).getTime() - new Date(a.lastMessageTime).getTime()
    );
  },
};
