import { format, formatDistanceToNow, isToday, isYesterday } from "date-fns";
import { ru } from "date-fns/locale";
import {
  Check,
  CheckCheck,
  Circle,
  MessageCircle,
  Paperclip,
  Phone,
  Search,
  Send,
  Smile,
  Trash2,
  UserPlus,
  Video,
  X,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useLocation } from "react-router";
import { toast } from "sonner";
import { Chat, messagesService } from "./messagesService";
import { AlumniProfile } from '../alumni/types';
import { alumni as mockAlumni } from "../alumni/data/mockAlumni.ts";
import { useAppSelector } from "../store/hooks";
import type { RootState } from "../store";
import { authService } from "../profile/services/auth.ts";
import { Avatar, AvatarFallback, AvatarImage } from "../components/ui/avatar";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardHeader } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { ScrollArea } from "../components/ui/scroll-area";

// Функция для безопасного получения инициалов из имени
const getInitials = (fullName: string | undefined | null, maxLetters: number = 2): string => {
  if (!fullName || fullName.trim() === "") return "?";
  
  const nameParts = fullName.trim().split(/\s+/);
  
  if (nameParts.length === 1) {
    return nameParts[0].slice(0, maxLetters).toUpperCase();
  }
  
  return nameParts
    .slice(0, maxLetters)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("");
};

// Нормализация ID (убирает префикс user_)
const normalizeId = (id: string | undefined | null): string => {
  if (!id) return "";
  return id.replace(/^user_/, "");
};

interface ChatInterfaceProps {
  selectedAlumniId?: string;
}

export function ChatInterface({ selectedAlumniId }: ChatInterfaceProps) {
  const location = useLocation();
  const { currentUser } = useAppSelector((state: RootState) => state.auth);
  const [selectedChatId, setSelectedChatId] = useState<string>("");
  const [messageText, setMessageText] = useState("");
  const [chats, setChats] = useState<Chat[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [showSearch, setShowSearch] = useState(false);
  const [showNewChat, setShowNewChat] = useState(false);
  const [newChatSearch, setNewChatSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Загрузка чатов
  useEffect(() => {
    const loadChats = () => {
      const savedChats = messagesService.getAllChats();
      setChats(messagesService.sortChatsByTime(savedChats));
      setLoading(false);
    };
    loadChats();

    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === messagesService.CHATS_STORAGE_KEY) {
        loadChats();
      }
    };

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  // Обработка selectedChatId из location.state (навигация из менторства)
  useEffect(() => {
    const chatIdFromState = (location.state as any)?.selectedChatId;
    if (chatIdFromState && currentUser) {
      const allChats = messagesService.getAllChats();
      const chat = allChats.find((c: Chat) => c.id === chatIdFromState);
      if (chat) {
        setChats((prev) => {
          const filtered = prev.filter((c) => c.id !== chat.id);
          return messagesService.sortChatsByTime([chat, ...filtered]);
        });
        setSelectedChatId(chat.id);
        window.history.replaceState({}, document.title);
      }
    }
  }, [location.state, currentUser]);

  // Получаем зарегистрированных пользователей + моковые данные
  const registeredUsers = authService.getRegisteredUsersAsAlumni();
  
  const adminUser: AlumniProfile = {
    id: 'admin_001',
    name: 'Системный администратор',
    avatar: '',
    title: 'Системный администратор',
    company: 'Ассоциация выпускников',
    location: '',
    graduationYear: new Date().getFullYear(),
    major: '',
    bio: 'Системный администратор Ассоциации выпускников',
    skills: [],
    interests: [],
    isMentor: false,
    schoolHelpStatus: 'ready',
    classLetter: 'А',
    email: ""
  };

  const allAlumni = [...mockAlumni, ...registeredUsers, adminUser];

  // Загрузка чата при выборе из Directory
  useEffect(() => {
    if (!selectedAlumniId || !currentUser) return;

    // Защита от создания чата с самим собой
    if (normalizeId(selectedAlumniId) === normalizeId(currentUser.id)) {
      console.warn("Попытка создать чат с самим собой");
      return;
    }

    const alumniData = allAlumni.find((a) => normalizeId(a.id) === normalizeId(selectedAlumniId));
    if (!alumniData) return;

    const chat = messagesService.getOrCreateChat({
      id: alumniData.id,
      name: alumniData.name,
      avatar: alumniData.avatar,
      title: alumniData.title,
      company: alumniData.company,
    });

    setChats((prev) => {
      const filtered = prev.filter((c) => c.id !== chat.id);
      return messagesService.sortChatsByTime([chat, ...filtered]);
    });
    setSelectedChatId(chat.id);
  }, [selectedAlumniId, currentUser, allAlumni]);

  // Прокрутка к последнему сообщению
  const [lastMessageCount, setLastMessageCount] = useState(0);

  useEffect(() => {
    const currentChat = chats.find((c) => c.id === selectedChatId);
    if (currentChat && currentChat.messages.length > lastMessageCount) {
      setLastMessageCount(currentChat.messages.length);
    }
  }, [chats, selectedChatId, lastMessageCount]);

  // Отмечаем сообщения как прочитанные при выборе чата
  useEffect(() => {
    if (selectedChatId && currentUser) {
      messagesService.markAsRead(selectedChatId, currentUser.id);
      setChats((prev) =>
        prev.map((chat) =>
          chat.id === selectedChatId
            ? {
                ...chat,
                unreadCount: 0,
                messages: chat.messages.map((m) => ({ ...m, isRead: true })),
              }
            : chat,
        ),
      );
    }
  }, [selectedChatId, currentUser]);

  const selectedChat = chats.find((c) => c.id === selectedChatId);

  useEffect(() => {
    if (selectedChat) {
      setLastMessageCount(selectedChat.messages.length);
    }
  }, [selectedChatId, selectedChat]);

  const handleSendMessage = () => {
    if (!messageText.trim() || !selectedChatId || !currentUser) return;

    const message = messagesService.sendMessage(
      selectedChatId,
      currentUser.id,
      currentUser.name,
      currentUser.avatar,
      messageText.trim(),
    );

    setChats((prev) =>
      prev.map((chat) => {
        if (chat.id === selectedChatId) {
          return {
            ...chat,
            messages: [...chat.messages, message],
            lastMessage: message.content,
            lastMessageTime: new Date(),
          };
        }
        return chat;
      }),
    );

    setMessageText("");
    toast.success("Сообщение отправлено");
  };

  const handleTypingStart = useCallback(() => {
    if (!selectedChatId) return;
    messagesService.setTypingStatus(selectedChatId, true);

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(() => {
      messagesService.setTypingStatus(selectedChatId, false);
    }, 3000);
  }, [selectedChatId]);

  const handleTypingStop = useCallback(() => {
    if (!selectedChatId) return;
    messagesService.setTypingStatus(selectedChatId, false);
  }, [selectedChatId]);

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleDeleteChat = (chatId: string) => {
    if (!confirm("Удалить этот чат?")) return;
    messagesService.deleteChat(chatId);
    setChats((prev) => prev.filter((c) => c.id !== chatId));
    if (selectedChatId === chatId) {
      setSelectedChatId("");
    }
    toast.success("Чат удалён");
  };

  const handleNewChat = (participant: AlumniProfile) => {
    // Защита от создания чата с самим собой
    if (normalizeId(participant.id) === normalizeId(currentUser?.id)) {
      toast.error("Нельзя начать чат с самим собой");
      return;
    }

    const chat = messagesService.getOrCreateChat({
      id: participant.id,
      name: participant.name,
      avatar: participant.avatar,
      title: participant.title,
      company: participant.company,
    });

    setChats((prev) => {
      const filtered = prev.filter((c) => c.id !== chat.id);
      return messagesService.sortChatsByTime([chat, ...filtered]);
    });

    setSelectedChatId(chat.id);
    setShowNewChat(false);
    setNewChatSearch("");
    toast.success(`Чат с ${participant.name} создан`);
  };

  const filteredChats = messagesService.searchChats(searchQuery, chats);

  // Список выпускников для нового чата (исключаем себя и уже существующие чаты)
  const availableAlumni = allAlumni.filter((a) => {
    const normalizedCurrentId = normalizeId(currentUser?.id);
    const normalizedAlumniId = normalizeId(a.id);

    // Исключаем текущего пользователя
    if (normalizedAlumniId === normalizedCurrentId) return false;

    // Исключаем уже существующие чаты
    if (chats.some((c) => normalizeId(c.participantId) === normalizedAlumniId)) return false;

    // Поиск по имени или компании
    return (
      a.name.toLowerCase().includes(newChatSearch.toLowerCase()) ||
      a.company.toLowerCase().includes(newChatSearch.toLowerCase())
    );
  });

  // Форматирование времени сообщения
  const formatMessageTime = (date: Date) => {
    const d = new Date(date);
    if (isToday(d)) {
      return format(d, "HH:mm");
    } else if (isYesterday(d)) {
      return "Вчера " + format(d, "HH:mm");
    }
    return format(d, "d MMM, HH:mm", { locale: ru });
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 h-[600px]">
      {/* Chat List */}
      <Card className="md:col-span-1 flex flex-col">
        <CardHeader className="flex items-center justify-between pb-2">
          <h3 className="font-semibold">Сообщения</h3>
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowNewChat(true)}
              title="Новый чат"
            >
              <UserPlus className="size-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowSearch(!showSearch)}
            >
              <Search className="size-4" />
            </Button>
          </div>
        </CardHeader>

        {showSearch && (
          <div className="px-3 pb-2">
            <Input
              placeholder="Поиск чатов..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-9"
            />
          </div>
        )}

        <CardContent className="flex-1 p-0">
          <ScrollArea className="h-[480px]">
            {loading ? (
              <div className="flex items-center justify-center h-32">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              </div>
            ) : filteredChats.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-40 text-center p-4">
                <MessageCircle className="size-12 text-muted-foreground mb-2" />
                <p className="text-sm text-muted-foreground">Нет чатов</p>
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-2"
                  onClick={() => setShowNewChat(true)}
                >
                  Начать общение
                </Button>
              </div>
            ) : (
              filteredChats.map((chat) => (
                <div
                  key={chat.id}
                  onClick={() => setSelectedChatId(chat.id)}
                  className={`w-full p-3 flex items-start gap-3 hover:bg-muted/50 transition-colors cursor-pointer relative ${
                    selectedChatId === chat.id ? "bg-muted" : ""
                  }`}
                >
                  <div className="relative">
                    <Avatar className="size-12">
                      <AvatarImage
                        src={chat.participantAvatar}
                        alt={chat.participantName}
                      />
                      <AvatarFallback>
                        {getInitials(chat.participantName)}
                      </AvatarFallback>
                    </Avatar>
                    <Circle className="absolute bottom-0 right-0 size-3 fill-green-500 text-green-500 border-2 border-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="font-semibold text-sm truncate">
                        {chat.participantName}
                      </h4>
                      <span className="text-xs text-muted-foreground whitespace-nowrap">
                        {formatDistanceToNow(chat.lastMessageTime, {
                          addSuffix: true,
                          locale: ru,
                        })}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      {chat.isTyping ? (
                        <span className="text-xs text-primary animate-pulse">
                          печатает...
                        </span>
                      ) : (
                        <p className="text-sm text-muted-foreground truncate">
                          {chat.lastMessage || "Нет сообщений"}
                        </p>
                      )}
                    </div>
                  </div>
                  {chat.unreadCount > 0 && (
                    <Badge className="absolute top-3 right-3 size-5 flex items-center justify-center p-0 text-xs bg-emerald-500">
                      {chat.unreadCount}
                    </Badge>
                  )}
                </div>
              ))
            )}
          </ScrollArea>
        </CardContent>
      </Card>

      {/* Chat Messages */}
      <Card className="md:col-span-2 flex flex-col">
        {selectedChat ? (
          <>
            <CardHeader className="border-b py-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Avatar className="size-10">
                    <AvatarImage
                      src={selectedChat.participantAvatar}
                      alt={selectedChat.participantName}
                    />
                    <AvatarFallback>
                      {getInitials(selectedChat.participantName)}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <h3 className="font-semibold">
                      {selectedChat.participantName}
                    </h3>
                    <div className="flex items-center gap-1">
                      <Circle className="size-2 fill-green-500 text-green-500" />
                      <span className="text-xs text-muted-foreground">
                        В сети
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => toast.info("Аудиозвонок")}
                  >
                    <Phone className="size-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => toast.info("Видеозвонок")}
                  >
                    <Video className="size-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDeleteChat(selectedChat.id)}
                  >
                    <Trash2 className="size-4 text-red-500" />
                  </Button>
                </div>
              </div>
            </CardHeader>

            <CardContent className="flex-1 flex flex-col p-0">
              <ScrollArea className="flex-1 p-4">
                <div className="space-y-3">
                  {selectedChat.messages.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      <p>Начните общение с {selectedChat.participantName}</p>
                    </div>
                  ) : (
                    selectedChat.messages.map((message) => (
                      <div
                        key={message.id}
                        className={`flex gap-2 ${message.senderId === currentUser?.id ? "flex-row-reverse" : ""}`}
                      >
                        {message.senderId !== currentUser?.id && (
                          <Avatar className="size-8">
                            <AvatarImage
                              src={message.senderAvatar}
                              alt={message.senderName}
                            />
                            <AvatarFallback className="text-xs">
                              {getInitials(message.senderName)}
                            </AvatarFallback>
                          </Avatar>
                        )}
                        <div
                          className={`max-w-[70%] rounded-2xl px-4 py-2 ${
                            message.senderId === currentUser?.id
                              ? "bg-emerald-500 text-white"
                              : "bg-gray-100"
                          }`}
                        >
                          <p className="text-sm whitespace-pre-wrap">
                            {message.content}
                          </p>
                          <div
                            className={`flex items-center gap-1 mt-1 text-xs ${
                              message.senderId === currentUser?.id
                                ? "text-white/70"
                                : "text-muted-foreground"
                            }`}
                          >
                            <span>{formatMessageTime(message.timestamp)}</span>
                            {message.senderId === currentUser?.id &&
                              (message.status === "read" ? (
                                <CheckCheck className="size-3 ml-1" />
                              ) : (
                                <Check className="size-3 ml-1" />
                              ))}
                          </div>
                        </div>
                      </div>
                    ))
                  )}

                  {selectedChat.isTyping && (
                    <div className="flex gap-2">
                      <Avatar className="size-8">
                        <AvatarFallback className="text-xs">
                          {getInitials(selectedChat.participantName)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="bg-gray-100 rounded-2xl px-4 py-3">
                        <div className="flex items-center gap-1">
                          <div className="flex space-x-1">
                            <div
                              className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                              style={{ animationDelay: "0ms" }}
                            ></div>
                            <div
                              className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                              style={{ animationDelay: "150ms" }}
                            ></div>
                            <div
                              className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                              style={{ animationDelay: "300ms" }}
                            ></div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  <div ref={messagesEndRef} />
                </div>
              </ScrollArea>

              <div className="p-3 border-t">
                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => toast.info("Скоро")}
                  >
                    <Paperclip className="size-4" />
                  </Button>

                  <div className="flex-1 relative">
                    <Input
                      placeholder="Напишите сообщение..."
                      value={messageText}
                      onChange={(e) => {
                        setMessageText(e.target.value);
                        if (e.target.value.length > 0) {
                          handleTypingStart();
                        } else {
                          handleTypingStop();
                        }
                      }}
                      onKeyPress={handleKeyPress}
                      className="pr-10"
                    />

                    <Button
                      variant="ghost"
                      size="sm"
                      className="absolute right-1 top-1/2 -translate-y-1/2"
                      onClick={() => toast.info("Скоро")}
                    >
                      <Smile className="size-4" />
                    </Button>
                  </div>

                  <Button
                    onClick={handleSendMessage}
                    disabled={!messageText.trim()}
                    className="bg-emerald-500 hover:bg-emerald-600"
                  >
                    <Send className="size-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </>
        ) : (
          <CardContent className="flex items-center justify-center h-full">
            <div className="text-center space-y-4">
              <div className="size-20 mx-auto bg-emerald-100 rounded-full flex items-center justify-center">
                <MessageCircle className="size-10 text-emerald-600" />
              </div>
              <h3 className="text-lg font-semibold">Выберите чат</h3>
              <p className="text-muted-foreground max-w-xs">
                Выберите собеседника из списка или начните новый диалог
              </p>
              <Button
                onClick={() => setShowNewChat(true)}
                className="bg-emerald-500 hover:bg-emerald-600"
              >
                <UserPlus className="size-4 mr-2" />
                Новый чат
              </Button>
            </div>
          </CardContent>
        )}
      </Card>

      {/* New Chat Modal - Portal */}
      {showNewChat &&
        createPortal(
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[9999]">
            <Card className="w-full max-w-md mx-4 max-h-[80vh]">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <h3 className="font-semibold">Новый чат</h3>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setShowNewChat(false);
                    setNewChatSearch("");
                  }}
                >
                  <X className="size-4" />
                </Button>
              </CardHeader>
              <CardContent>
                <Input
                  placeholder="Поиск выпускников..."
                  value={newChatSearch}
                  onChange={(e) => setNewChatSearch(e.target.value)}
                  className="mb-3"
                />
                <ScrollArea className="h-[300px]">
                  {availableAlumni.length === 0 ? (
                    <p className="text-center text-muted-foreground py-4">
                      Нет доступных выпускников
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {availableAlumni.map((alumniItem) => (
                        <button
                          key={alumniItem.id}
                          onClick={() => handleNewChat(alumniItem)}
                          className="w-full flex items-center gap-3 p-2 hover:bg-muted rounded-lg transition-colors"
                        >
                          <Avatar className="size-10">
                            <AvatarImage
                              src={alumniItem.avatar}
                              alt={alumniItem.name}
                            />
                            <AvatarFallback>
                              {getInitials(alumniItem.name)}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex-1 text-left">
                            <p className="font-semibold text-sm">
                              {alumniItem.name}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {alumniItem.title} в {alumniItem.company}
                            </p>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </ScrollArea>
              </CardContent>
            </Card>
          </div>,
          document.body,
        )}
    </div>
  );
}