import { api, ApiResponse } from '../services/api/client';
import { isMockMode } from '../services/api/config';

export interface Message {
  id: string;
  senderId: string;
  senderName: string;
  senderAvatar?: string;
  content: string;
  timestamp: string;
  isRead: boolean;
  status: 'sent' | 'delivered' | 'read';
}

export interface Chat {
  id: string;
  participantId: string;
  participantName: string;
  participantAvatar?: string;
  lastMessage: string;
  lastMessageTime: string;
  unreadCount: number;
  messages: Message[];
  isTyping?: boolean;
}

// Вспомогательные функции
const generateId = () => Math.random().toString(36).substring(2, 11);

// Мок API
const mockChatApi = {
  getChats: async (): Promise<ApiResponse<Chat[]>> => {
    const chats = JSON.parse(localStorage.getItem('alumni_chats') || '[]');
    return { success: true, data: chats };
  },

  getChat: async (id: string): Promise<ApiResponse<Chat>> => {
    const chats = JSON.parse(localStorage.getItem('alumni_chats') || '[]');
    const chat = chats.find((c: Chat) => c.id === id);
    if (!chat) return { success: false, error: 'Чат не найден', status: 404 };
    return { success: true, data: chat };
  },

  createOrGetChat: async (participantId: string): Promise<ApiResponse<Chat>> => {
    const STORAGE_KEYS = { USERS: 'alumni_users', CHATS: 'alumni_chats', CURRENT_USER: 'alumni_current_user' };
    
    const users = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || '{}') as Record<string, any>;
    
    let participant: any = null;
    for (const email in users) {
      if (users[email].user.id === participantId) {
        participant = users[email].user;
        break;
      }
    }
    
    if (!participant) return { success: false, error: 'Пользователь не найден' };
    
    const chats = JSON.parse(localStorage.getItem(STORAGE_KEYS.CHATS) || '[]');
    let chat = chats.find((c: Chat) => c.participantId === participantId);
    
    if (!chat) {
      chat = {
        id: generateId(),
        participantId: participant.id,
        participantName: participant.name,
        participantAvatar: participant.avatar,
        lastMessage: '',
        lastMessageTime: new Date().toISOString(),
        unreadCount: 0,
        messages: [],
      };
      chats.push(chat);
      localStorage.setItem(STORAGE_KEYS.CHATS, JSON.stringify(chats));
    }
    
    return { success: true, data: chat };
  },

  sendMessage: async (chatId: string, content: string): Promise<ApiResponse<Message>> => {
    const STORAGE_KEYS = { CHATS: 'alumni_chats', CURRENT_USER: 'alumni_current_user' };
    
    const currentUser = JSON.parse(localStorage.getItem(STORAGE_KEYS.CURRENT_USER) || 'null');
    if (!currentUser) return { success: false, error: 'Не авторизован' };
    
    const chats = JSON.parse(localStorage.getItem(STORAGE_KEYS.CHATS) || '[]');
    const chatIndex = chats.findIndex((c: Chat) => c.id === chatId);
    
    if (chatIndex === -1) return { success: false, error: 'Чат не найден' };
    
    const message: Message = {
      id: generateId(),
      senderId: currentUser.id,
      senderName: currentUser.name,
      senderAvatar: currentUser.avatar,
      content,
      timestamp: new Date().toISOString(),
      isRead: false,
      status: 'sent',
    };
    
    chats[chatIndex].messages.push(message);
    chats[chatIndex].lastMessage = content;
    chats[chatIndex].lastMessageTime = message.timestamp;
    localStorage.setItem(STORAGE_KEYS.CHATS, JSON.stringify(chats));
    
    return { success: true, data: message };
  },

  markAsRead: async (chatId: string): Promise<ApiResponse<void>> => {
    const chats = JSON.parse(localStorage.getItem('alumni_chats') || '[]');
    const chat = chats.find((c: Chat) => c.id === chatId);
    if (chat) {
      chat.unreadCount = 0;
      chat.messages.forEach((m: Message) => m.isRead = true);
      localStorage.setItem('alumni_chats', JSON.stringify(chats));
    }
    return { success: true };
  },

  deleteChat: async (chatId: string): Promise<ApiResponse<void>> => {
    const chats = JSON.parse(localStorage.getItem('alumni_chats') || '[]');
    const filtered = chats.filter((c: Chat) => c.id !== chatId);
    localStorage.setItem('alumni_chats', JSON.stringify(filtered));
    return { success: true };
  },
};

// Основное API
export const chatApi = {
  getChats: async (): Promise<ApiResponse<Chat[]>> => {
    if (isMockMode()) {
      return mockChatApi.getChats();
    }
    return api.get<Chat[]>('/chats', undefined);
  },

  getChat: async (id: string): Promise<ApiResponse<Chat>> => {
    if (isMockMode()) {
      return mockChatApi.getChat(id);
    }
    return api.get<Chat>(`/chats/${id}`, undefined);
  },

  createOrGetChat: async (participantId: string): Promise<ApiResponse<Chat>> => {
    if (isMockMode()) {
      return mockChatApi.createOrGetChat(participantId);
    }
    return api.post<Chat>('/chats', { participantId });
  },

  sendMessage: async (chatId: string, content: string): Promise<ApiResponse<Message>> => {
    if (isMockMode()) {
      return mockChatApi.sendMessage(chatId, content);
    }
    return api.post<Message>(`/chats/${chatId}/messages`, { content });
  },

  markAsRead: async (chatId: string): Promise<ApiResponse<void>> => {
    if (isMockMode()) {
      return mockChatApi.markAsRead(chatId);
    }
    return api.put<void>(`/chats/${chatId}/read`);
  },

  deleteChat: async (chatId: string): Promise<ApiResponse<void>> => {
    if (isMockMode()) {
      return mockChatApi.deleteChat(chatId);
    }
    return api.delete(`/chats/${chatId}`);
  },
};

export default chatApi;
