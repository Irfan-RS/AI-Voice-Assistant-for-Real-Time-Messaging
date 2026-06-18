
export interface User {
  id: string;
  name: string;
  avatar: string;
  status?: "online" | "offline" | "away";
  lastSeen?: string;
  isGhosting?: boolean;
  ghostingTimeout?: string; // ISO date string for when ghosting ends
  about?: string;
}

export interface Message {
  id: string;
  chatId: string;
  senderId: string;
  text: string;
  timestamp: string;
  edited?: boolean;
  editHistory?: { text: string; timestamp: string }[];
  isDeleted?: boolean;
  isImage?: boolean;
  imageUrl?: string;
  isCalendarEvent?: boolean;
  eventDetails?: CalendarEvent;
  ephemeralTTL?: number;
  viewedAt?: string;
}

export interface Chat {
  id: string;
  name: string;
  avatar: string;
  participants: User[];
  lastMessage?: Message;
  isGroup: boolean;
  unreadCount?: number;
  disabled?: boolean;
  disabledUntil?: string; // ISO date string
  media?: ChatMedia[];
  timestamp?: string;
}

export interface SearchFilter {
  keyword?: string;
  date?: string;
  time?: string;
  day?: string;
  contextMessages?: number; // Number of messages before and after to display for context
}

export interface ImageGenRequest {
  prompt: string;
  size?: "small" | "medium" | "large";
}

export interface ImageGenResponse {
  url: string;
  alt: string;
}

export interface CalendarEvent {
  title: string;
  date: string;
  time?: string;
  description?: string;
  location?: string;
}

export interface ChatMedia {
  id: string;
  type: "image" | "video" | "document";
  url: string;
  name: string;
  size: number;
  timestamp: string;
}

export interface MediaOptions {
  text: string;
  icon: React.ReactNode;
  action: () => void;
}
