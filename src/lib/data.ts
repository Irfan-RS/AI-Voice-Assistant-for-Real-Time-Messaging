import { User, Chat, Message, CalendarEvent, SearchFilter, ChatMedia } from "./types";

// Import profile images
import blackWidowProfile from "@/assets/black-widow-profile.jpg";
import indianWoman1 from "@/assets/indian-woman-1.jpg";
import indianMan1 from "@/assets/indian-man-1.jpg";
import indianWoman2 from "@/assets/indian-woman-2.jpg";
import indianMan2 from "@/assets/indian-man-2.jpg";
import indianWoman3 from "@/assets/indian-woman-3.jpg";
import indianMan3 from "@/assets/indian-man-3.jpg";
import indianWoman4 from "@/assets/indian-woman-4.jpg";
import projectTeamAvatar from "@/assets/project-team-avatar.jpg";

export const currentUser: User = {
  id: "user-1",
  name: "You",
  avatar: blackWidowProfile,
  status: "online",
  lastSeen: "now",
  about: "I am become death, destroyer of worlds",
};

export const users: User[] = [
  {
    id: "user-2",
    name: "Priya Patel",
    avatar: indianWoman1,
    status: "online",
    lastSeen: "2 minutes ago",
    about: "Living life to the fullest! ✨",
  },
  {
    id: "user-3",
    name: "Amit Sharma",
    avatar: indianMan1,
    status: "offline",
    lastSeen: "5 hours ago",
    about: "Tech enthusiast and coffee lover ☕",
  },
  {
    id: "user-4",
    name: "Neha Reddy",
    avatar: indianWoman2,
    status: "away",
    lastSeen: "1 hour ago",
    about: "At the gym 💪",
  },
  {
    id: "user-5",
    name: "Rajesh Kumar",
    avatar: indianMan2,
    status: "online",
    lastSeen: "just now",
    about: "Coding...",
  },
  {
    id: "user-6",
    name: "Anjali Nair",
    avatar: indianWoman3,
    status: "offline",
    lastSeen: "yesterday",
    about: "Dreaming of new adventures 🌟",
  },
  {
    id: "user-7",
    name: "Vikram Singh",
    avatar: indianMan3,
    status: "online",
    lastSeen: "10 minutes ago",
    about: "Entrepreneur by day, gamer by night 🎮",
  },
  {
    id: "user-8",
    name: "Deepika Menon",
    avatar: indianWoman4,
    status: "away",
    lastSeen: "30 minutes ago",
    about: "Meeting in progress 📊",
  },
];

export const chats: Chat[] = [
  {
    id: "chat-1",
    name: "Priya Patel",
    avatar: indianWoman1,
    participants: [currentUser, users[0]],
    isGroup: false,
    lastMessage: {
      id: "msg-1",
      chatId: "chat-1",
      senderId: "user-2",
      text: "Hey! How's the project coming along?",
      timestamp: "10:30 AM",
    },
    unreadCount: 2,
  },
  {
    id: "chat-2",
    name: "Amit Sharma",
    avatar: indianMan1,
    participants: [currentUser, users[1]],
    isGroup: false,
    lastMessage: {
      id: "msg-2",
      chatId: "chat-2",
      senderId: "user-1",
      text: "I've finished the initial design. Can you review it?",
      timestamp: "Yesterday",
    },
    unreadCount: 0,
  },
  {
    id: "chat-3",
    name: "Neha Reddy",
    avatar: indianWoman2,
    participants: [currentUser, users[2]],
    isGroup: false,
    lastMessage: {
      id: "msg-3",
      chatId: "chat-3",
      senderId: "user-3",
      text: "Sure, send it over!",
      timestamp: "2 days ago",
    },
    unreadCount: 0,
  },
  {
    id: "chat-4",
    name: "Project Team",
    avatar: projectTeamAvatar,
    participants: [currentUser, users[0], users[1], users[2]],
    isGroup: true,
    lastMessage: {
      id: "msg-4",
      chatId: "chat-4",
      senderId: "user-1",
      text: "Meeting today at 3 PM to discuss the roadmap.",
      timestamp: "Monday",
    },
    unreadCount: 5,
  },
  {
    id: "chat-5",
    name: "Rajesh Kumar",
    avatar: indianMan2,
    participants: [currentUser, users[3]],
    isGroup: false,
    lastMessage: {
      id: "msg-5",
      chatId: "chat-5",
      senderId: "user-5",
      text: "Can you help me with this bug?",
      timestamp: "1 week ago",
    },
    unreadCount: 0,
  },
  {
    id: "chat-6",
    name: "Anjali Nair",
    avatar: indianWoman3,
    participants: [currentUser, users[4]],
    isGroup: false,
    lastMessage: {
      id: "msg-6",
      chatId: "chat-6",
      senderId: "user-1",
      text: "Good night!",
      timestamp: "2 weeks ago",
    },
    unreadCount: 0,
  },
  {
    id: "chat-7",
    name: "Vikram Singh",
    avatar: indianMan3,
    participants: [currentUser, users[5]],
    isGroup: false,
    lastMessage: {
      id: "msg-7",
      chatId: "chat-7",
      senderId: "user-7",
      text: "Let's catch up soon.",
      timestamp: "1 month ago",
    },
    unreadCount: 0,
  },
  {
    id: "chat-8",
    name: "Deepika Menon",
    avatar: indianWoman4,
    participants: [currentUser, users[6]],
    isGroup: false,
    lastMessage: {
      id: "msg-8",
      chatId: "chat-8",
      senderId: "user-1",
      text: "How was the meeting?",
      timestamp: "2 months ago",
    },
    unreadCount: 0,
  },
];

export const mockMessages: { [chatId: string]: Message[] } = {
  "chat-1": [
    {
      id: "m-1",
      chatId: "chat-1",
      senderId: "user-2",
      text: "Hey! How's the project coming along?",
      timestamp: "10:30 AM",
    },
    {
      id: "m-2",
      chatId: "chat-1",
      senderId: "user-1",
      text: "It's going well. Just finished the initial design.",
      timestamp: "10:32 AM",
    },
    {
      id: "m-3",
      chatId: "chat-1",
      senderId: "user-2",
      text: "Great! Can I see it?",
      timestamp: "10:35 AM",
    },
    {
      id: "m-4",
      chatId: "chat-1",
      senderId: "user-1",
      text: "Sure, I'll send it over now.",
      timestamp: "10:36 AM",
    },
  ],
  "chat-2": [
    {
      id: "m-5",
      chatId: "chat-2",
      senderId: "user-1",
      text: "I've finished the initial design. Can you review it?",
      timestamp: "Yesterday",
    },
    {
      id: "m-6",
      chatId: "chat-2",
      senderId: "user-3",
      text: "Sure, send it over!",
      timestamp: "Yesterday",
    },
  ],
  "chat-3": [
    {
      id: "m-7",
      chatId: "chat-3",
      senderId: "user-3",
      text: "Sure, send it over!",
      timestamp: "2 days ago",
    },
  ],
  "chat-4": [
    {
      id: "m-8",
      chatId: "chat-4",
      senderId: "user-1",
      text: "Meeting today at 3 PM to discuss the roadmap.",
      timestamp: "Monday",
    },
  ],
  "chat-5": [
    {
      id: "m-9",
      chatId: "chat-5",
      senderId: "user-5",
      text: "Can you help me with this bug?",
      timestamp: "1 week ago",
    },
  ],
  "chat-6": [
    {
      id: "m-10",
      chatId: "chat-6",
      senderId: "user-1",
      text: "Good night!",
      timestamp: "2 weeks ago",
    },
  ],
  "chat-7": [
    {
      id: "m-11",
      chatId: "chat-7",
      senderId: "user-7",
      text: "Let's catch up soon.",
      timestamp: "1 month ago",
    },
  ],
  "chat-8": [
    {
      id: "m-12",
      chatId: "chat-8",
      senderId: "user-1",
      text: "How was the meeting?",
      timestamp: "2 months ago",
    },
  ],
};

export const searchMessages = (
  chatId: string,
  filter: { keyword?: string; date?: string },
  currentMessages: Message[]
): Message[] => {
  let results = [...currentMessages];

  if (filter.keyword) {
    results = results.filter((message) =>
      message.text.toLowerCase().includes(filter.keyword!.toLowerCase())
    );
  }

  if (filter.date) {
    results = results.filter((message) => {
      const messageDate = new Date(message.timestamp).toLocaleDateString();
      return messageDate === filter.date;
    });
  }

  return results;
};

// Enhanced image generation function that uses real AI (Pollinations.ai)
export const generateImage = async (prompt: string): Promise<{ url: string; alt: string }> => {
  try {
    // Simulate API delay for better UX
    await new Promise((resolve) => setTimeout(resolve, 2000));
    
    // Generate a random seed for varied results
    const seed = Math.floor(Math.random() * 1000000);
    const width = 800;
    const height = 600;
    
    // Clean prompt for URL
    const cleanedPrompt = encodeURIComponent(prompt.trim());
    const imageUrl = `https://image.pollinations.ai/prompt/${cleanedPrompt}?width=${width}&height=${height}&seed=${seed}&nologo=true`;
    
    return {
      url: imageUrl,
      alt: `Generated AI image for: "${prompt}"`,
    };
  } catch (error) {
    console.error("Error generating image:", error);
    throw new Error("Failed to generate image");
  }
};

export const disableChat = (chatId: string, duration: number) => {
  const chat = chats.find((c) => c.id === chatId);
  if (chat) {
    chat.disabled = true;
    chat.disabledUntil = new Date(Date.now() + duration).toISOString();
  }
};


// Store media items in memory for demo purposes
const chatMediaStorage: { [chatId: string]: ChatMedia[] } = {};

export const getChatMedia = (chatId: string): ChatMedia[] => {
  if (!chatMediaStorage[chatId]) {
    chatMediaStorage[chatId] = [
      {
        id: "media-1",
        type: "image", 
        url: "https://images.unsplash.com/photo-1687360441488-799937c3599f?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2940&q=80",
        name: "Image 1",
        size: 2.5,
        timestamp: new Date().toISOString(),
      },
      {
        id: "media-2", 
        type: "video",
        url: "https://sample-videos.com/video123/mp4/720/big_buck_bunny_720p_1mb.mp4",
        name: "Video 1", 
        size: 10.2,
        timestamp: new Date().toISOString(),
      },
    ];
  }
  return chatMediaStorage[chatId];
};

export const deleteMediaItem = (chatId: string, mediaId: string) => {
  if (chatMediaStorage[chatId]) {
    chatMediaStorage[chatId] = chatMediaStorage[chatId].filter(item => item.id !== mediaId);
  }
};

export const addCalendarEvent = (chatId: string, eventDetails: { title: string; date: string; time?: string; description?: string; location?: string }) => {
  console.log(`Adding calendar event to chat ${chatId}:`, eventDetails);
};

export const addNewChat = (chat: Chat) => {
  chats.unshift(chat); // Add to beginning of array
  mockMessages[chat.id] = []; // Initialize empty message array
};