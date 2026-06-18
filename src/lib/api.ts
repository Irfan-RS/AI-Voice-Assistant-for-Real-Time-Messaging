import { Chat, Message, CalendarEvent } from "./types";
import { toast } from "sonner";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8001/api";
const WS_BASE_URL = import.meta.env.VITE_WS_URL || "ws://localhost:8001";

// --- JWT Auth Helpers ---
// Use sessionStorage so tabs don't overwrite each other's credentials during dual-client testing!
export const getAuthToken = (): string | null => {
  return sessionStorage.getItem("smart_chat_token");
};

export const getStoredUser = (): any | null => {
  const user = sessionStorage.getItem("smart_chat_user");
  return user ? JSON.parse(user) : null;
};

// Helper: Standard Fetch headers with Authorization
const getHeaders = (contentType = "application/json") => {
  const headers: HeadersInit = {};
  if (contentType) {
    headers["Content-Type"] = contentType;
  }
  const token = getAuthToken();
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  return headers;
};

// --- WebSocket connection ---
type wsCallback = (event: { type: string; [key: string]: any }) => void;
const wsSubscribers = new Set<wsCallback>();
let wsConn: WebSocket | null = null;
let reconnectTimer: any = null;

export const subscribeToWsEvents = (callback: wsCallback) => {
  wsSubscribers.add(callback);
  return () => {
    wsSubscribers.delete(callback);
  };
};

export const connectWebSocket = () => {
  const token = getAuthToken();
  if (!token) {
    disconnectWebSocket();
    return;
  }

  if (wsConn && (wsConn.readyState === WebSocket.CONNECTING || wsConn.readyState === WebSocket.OPEN)) {
    return;
  }

  try {
    if (reconnectTimer) clearTimeout(reconnectTimer);
    
    wsConn = new WebSocket(`${WS_BASE_URL}/ws?token=${token}`);

    wsConn.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        wsSubscribers.forEach((cb) => cb(data));
      } catch (err) {
        console.error("Failed to parse WebSocket event:", err);
      }
    };

    wsConn.onclose = () => {
      reconnectTimer = setTimeout(connectWebSocket, 5000); // Reconnect in 5 seconds
    };

    wsConn.onerror = () => {
      wsConn?.close();
    };
  } catch (e) {
    reconnectTimer = setTimeout(connectWebSocket, 5000);
  }
};

export const disconnectWebSocket = () => {
  if (reconnectTimer) clearTimeout(reconnectTimer);
  if (wsConn) {
    wsConn.onclose = null; // Prevent reconnect on explicit logout
    wsConn.close();
    wsConn = null;
  }
};

// Auto connect if token exists
if (getAuthToken()) {
  connectWebSocket();
}

// --- API Services ---
export const ApiService = {
  // Authentication services
  login: async (emailOrUsername: string, password: string): Promise<any> => {
    const res = await fetch(`${API_BASE_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email_or_username: emailOrUsername, password })
    });
    
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || "Incorrect username or password");
    }
    
    const data = await res.json();
    sessionStorage.setItem("smart_chat_token", data.token);
    sessionStorage.setItem("smart_chat_user", JSON.stringify(data.user));
    
    // Connect websocket after login
    connectWebSocket();
    return data;
  },

  register: async (username: string, email: string, password: string): Promise<any> => {
    const res = await fetch(`${API_BASE_URL}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, email, password })
    });
    
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || "Registration failed");
    }
    
    return await res.json();
  },

  logout: () => {
    sessionStorage.removeItem("smart_chat_token");
    sessionStorage.removeItem("smart_chat_user");
    disconnectWebSocket();
  },

  // Search contacts online
  searchUsers: async (query: string): Promise<any[]> => {
    const res = await fetch(`${API_BASE_URL}/users/search?query=${encodeURIComponent(query)}`, {
      headers: getHeaders()
    });
    if (!res.ok) throw new Error("Search failed");
    return await res.json();
  },

  // Fetch Chats
  getChats: async (): Promise<Chat[]> => {
    try {
      const res = await fetch(`${API_BASE_URL}/chats`, {
        headers: getHeaders()
      });
      if (!res.ok) throw new Error("Failed to fetch chats");
      return await res.json();
    } catch (e) {
      console.error("Error loading chats", e);
      return [];
    }
  },

  // Create new Chat
  createChat: async (chat: { id: string, name?: string, isGroup: boolean, participant_ids: string[] }): Promise<Chat> => {
    const res = await fetch(`${API_BASE_URL}/chats`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify({
        id: chat.id,
        name: chat.name,
        is_group: chat.isGroup,
        participant_ids: chat.participant_ids
      })
    });
    if (!res.ok) throw new Error("Failed to create chat");
    return await res.json();
  },

  // Fetch Messages for a Chat
  getMessages: async (chatId: string): Promise<Message[]> => {
    try {
      const res = await fetch(`${API_BASE_URL}/messages/${chatId}`, {
        headers: getHeaders()
      });
      if (!res.ok) throw new Error("Failed to fetch messages");
      return await res.json();
    } catch (e) {
      console.error("Error loading messages", e);
      return [];
    }
  },

  // Send a Message
  sendMessage: async (msg: Message): Promise<Message> => {
    const res = await fetch(`${API_BASE_URL}/messages`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify({
        id: msg.id,
        chatId: msg.chatId,
        senderId: msg.senderId,
        text: msg.text,
        timestamp: msg.timestamp,
        isImage: msg.isImage,
        imageUrl: msg.imageUrl,
        isCalendarEvent: msg.isCalendarEvent,
        eventDetails: msg.eventDetails,
        ephemeralTTL: msg.ephemeralTTL
      })
    });
    if (!res.ok) throw new Error("Failed to send message");
    return await res.json();
  },

  // Mark message as viewed (starts ephemeral countdown)
  markAsViewed: async (messageId: string, chatId: string): Promise<void> => {
    try {
      await fetch(`${API_BASE_URL}/messages/${messageId}/view`, {
        method: "POST",
        headers: getHeaders()
      });
    } catch (e) {
      console.error("Failed to mark message as viewed", e);
    }
  },

  // Delete message
  deleteMessage: async (messageId: string, chatId: string): Promise<void> => {
    const res = await fetch(`${API_BASE_URL}/messages/${messageId}`, {
      method: "DELETE",
      headers: getHeaders()
    });
    if (!res.ok) throw new Error("Failed to delete message");
  },

  // Get scheduled meetings
  getMeetings: async (): Promise<any[]> => {
    try {
      const res = await fetch(`${API_BASE_URL}/meetings`, {
        headers: getHeaders()
      });
      if (!res.ok) throw new Error("Failed to fetch meetings");
      return await res.json();
    } catch (e) {
      console.error("Failed to load meetings", e);
      return [];
    }
  },

  // Schedule a meeting
  scheduleMeeting: async (meeting: any): Promise<any> => {
    const res = await fetch(`${API_BASE_URL}/meetings`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify({
        id: meeting.id,
        title: meeting.title,
        date: meeting.date,
        time: meeting.time,
        duration: meeting.duration,
        participants: meeting.participants,
        location: meeting.location,
        description: meeting.description,
        priority: meeting.priority,
        meetingLink: meeting.meetingLink
      })
    });
    if (!res.ok) throw new Error("Failed to schedule meeting");
    return await res.json();
  },

  // Send voice command for AI NLP Intent processing
  sendVoiceCommand: async (command: string, activeChatId?: string): Promise<{ response: string, action?: string, payload?: any }> => {
    const res = await fetch(`${API_BASE_URL}/voice/command`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify({ command, active_chat_id: activeChatId })
    });
    if (!res.ok) throw new Error("Voice command failed");
    return await res.json();
  }
};
