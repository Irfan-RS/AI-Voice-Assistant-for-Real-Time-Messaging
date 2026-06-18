import React, { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { Chat } from "@/lib/types";
import { 
  Search, 
  MessageSquare, 
  Sun, 
  Moon, 
  LogOut, 
  UserPlus, 
  User as UserIcon, 
  Sparkles,
  MoreVertical,
  Check,
  CheckCheck
} from "lucide-react";
import { ApiService, subscribeToWsEvents, getStoredUser } from "@/lib/api";
import { useTheme } from "@/components/ThemeProvider";
import ProfileManager from "./ProfileManager";
import NewChatCreator from "./NewChatCreator";
import { toast } from "sonner";

interface SidebarProps {
  selectedChatId: string | null;
  onChatSelect: (chat: Chat) => void;
  className?: string;
}

const Sidebar: React.FC<SidebarProps> = ({
  selectedChatId,
  onChatSelect,
  className,
}) => {
  const [chatsList, setChatsList] = useState<Chat[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [showProfile, setShowProfile] = useState(false);
  const [showNewChat, setShowNewChat] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  
  // Instagram-style online search results
  const [onlineSearchResults, setOnlineSearchResults] = useState<any[]>([]);
  const [isSearchingOnline, setIsSearchingOnline] = useState(false);

  const { theme, setTheme, actualTheme } = useTheme();
  const me = getStoredUser() || { username: "You", email: "", avatar: "" };

  const loadChats = async () => {
    try {
      const data = await ApiService.getChats();
      setChatsList(data);
    } catch (e) {
      console.error("Failed to load chats:", e);
    }
  };

  useEffect(() => {
    loadChats();

    const unsubscribe = subscribeToWsEvents((event) => {
      if (event.type === "CHAT_CREATED") {
        loadChats();
      } else if (event.type === "MESSAGE_SENT") {
        // Update last message in chat list
        setChatsList((prev) =>
          prev.map((c) => {
            if (c.id === event.message.chatId) {
              return {
                ...c,
                lastMessage: event.message,
                unreadCount: selectedChatId === c.id ? 0 : (c.unreadCount || 0) + 1
              };
            }
            return c;
          })
        );
      } else if (event.type === "PRESENCE_CHANGED") {
        // Update online status of participants
        setChatsList((prev) =>
          prev.map((c) => ({
            ...c,
            participants: c.participants.map((p) =>
              p.id === event.userId ? { ...p, status: event.status, lastSeen: event.lastSeen } : p
            )
          }))
        );
      }
    });

    return () => {
      unsubscribe();
    };
  }, [selectedChatId]);

  // Execute online user search when search query changes
  useEffect(() => {
    if (!searchQuery.trim()) {
      setOnlineSearchResults([]);
      return;
    }

    const delayDebounce = setTimeout(async () => {
      setIsSearchingOnline(true);
      try {
        const results = await ApiService.searchUsers(searchQuery);
        setOnlineSearchResults(results);
      } catch (err) {
        console.error(err);
      } finally {
        setIsSearchingOnline(false);
      }
    }, 400);

    return () => clearTimeout(delayDebounce);
  }, [searchQuery]);

  const handleStartOnlineChat = async (user: any) => {
    try {
      const chatObj = {
        id: `chat-${Date.now()}`,
        isGroup: false,
        participant_ids: [user.id]
      };
      const newChat = await ApiService.createChat(chatObj);
      toast.success(`Chat started with ${user.username}!`);
      setSearchQuery("");
      onChatSelect(newChat);
      loadChats();
    } catch (e) {
      toast.error("Failed to initiate chat.");
    }
  };

  const handleLogout = () => {
    ApiService.logout();
    toast.success("Disconnected. Access token revoked.");
    window.dispatchEvent(new Event("auth-change"));
  };

  // Filter existing chats locally
  const filteredChats = chatsList.filter((chat) =>
    chat.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className={cn(
      "w-full h-full flex flex-col bg-[#111b21] text-[#e9edef] border-r border-[#222d34]",
      className
    )}>
      
      {/* WhatsApp Sidebar Header */}
      <div className="h-[60px] bg-[#202c33] px-4 flex items-center justify-between border-b border-[#222d34]">
        
        {/* User profile avatar (Click opens profile manager) */}
        <button 
          onClick={() => setShowProfile(true)}
          className="flex items-center space-x-2.5 focus:outline-none group"
          title="Open Profile Settings"
        >
          <img
            src={me.avatar || `https://api.dicebear.com/7.x/adventurer/svg?seed=${me.username}`}
            alt={me.username}
            className="w-10 h-10 rounded-full border border-[#222d34] object-cover group-hover:opacity-85 transition-opacity"
          />
          <div className="hidden lg:block text-left">
            <p className="text-sm font-semibold truncate max-w-[100px]">{me.username}</p>
            <p className="text-[10px] text-[#8696a0]">Online</p>
          </div>
        </button>

        {/* Header Action Icons */}
        <div className="flex items-center space-x-3.5 text-[#aebac1]">
          <button 
            onClick={() => setTheme(actualTheme === "dark" ? "light" : "dark")}
            className="hover:text-[#e9edef] transition-colors p-1.5 rounded-full hover:bg-[#2a3942]"
            title="Toggle Light/Dark Theme"
          >
            {actualTheme === "dark" ? <Sun size={20} /> : <Moon size={20} />}
          </button>
          
          <button 
            onClick={() => setShowNewChat(true)}
            className="hover:text-[#e9edef] transition-colors p-1.5 rounded-full hover:bg-[#2a3942]"
            title="Start New Chat"
          >
            <UserPlus size={20} />
          </button>

          <div className="relative">
            <button 
              onClick={() => setShowMenu(!showMenu)}
              className="hover:text-[#e9edef] transition-colors p-1.5 rounded-full hover:bg-[#2a3942]"
              title="Menu Options"
            >
              <MoreVertical size={20} />
            </button>

            {showMenu && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setShowMenu(false)} />
                <div className="absolute right-0 top-11 w-40 bg-[#233138] border border-[#2d3f4b] rounded-lg shadow-xl py-2 z-20 animate-scale-in text-sm text-[#d1d7db]">
                  <button
                    onClick={() => { setShowProfile(true); setShowMenu(false); }}
                    className="w-full text-left px-4 py-2 hover:bg-[#182229] flex items-center gap-2"
                  >
                    <UserIcon size={16} />
                    Profile
                  </button>
                  <button
                    onClick={handleLogout}
                    className="w-full text-left px-4 py-2 hover:bg-[#182229] text-red-400 flex items-center gap-2"
                  >
                    <LogOut size={16} />
                    Logout
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* WhatsApp Search Bar */}
      <div className="p-2 bg-[#111b21] border-b border-[#222d34]">
        <div className="relative flex items-center bg-[#202c33] rounded-xl px-3 py-1.5">
          <Search size={16} className="text-[#8696a0] mr-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search chats or discover users online..."
            className="w-full bg-transparent focus:outline-none text-sm text-[#e9edef] placeholder-[#8696a0] pr-4"
          />
        </div>
      </div>

      {/* Main List Area (Chats & Online search result) */}
      <div className="flex-1 overflow-y-auto">
        
        {/* Instagram style: ONLINE DIRECT SEARCH RESULT */}
        {searchQuery.trim() !== "" && (
          <div className="bg-[#182229]/40 border-b border-[#222d34]/60">
            <div className="px-4 py-2 text-xs font-semibold text-[#00a884] uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles size={12} />
              <span>Discover Users Online</span>
            </div>
            
            {isSearchingOnline ? (
              <div className="p-4 text-center text-xs text-[#8696a0]">
                Searching active registry...
              </div>
            ) : onlineSearchResults.length === 0 ? (
              <div className="p-4 text-center text-xs text-[#8696a0]">
                No online users found matching "{searchQuery}"
              </div>
            ) : (
              <div className="divide-y divide-[#222d34]/40">
                {onlineSearchResults.map((user) => (
                  <div
                    key={user.id}
                    onClick={() => handleStartOnlineChat(user)}
                    className="flex items-center px-4 py-3 hover:bg-[#202c33]/80 cursor-pointer transition-colors"
                  >
                    <img
                      src={user.avatar || `https://api.dicebear.com/7.x/adventurer/svg?seed=${user.username}`}
                      alt={user.username}
                      className="w-10 h-10 rounded-full object-cover border border-[#222d34]"
                    />
                    <div className="ml-3 flex-1">
                      <p className="text-sm font-semibold text-[#e9edef]">{user.username}</p>
                      <p className="text-xs text-[#8696a0] truncate">{user.about}</p>
                    </div>
                    <button className="p-1.5 bg-[#00a884]/10 text-[#00a884] hover:bg-[#00a884]/20 rounded-full transition-all">
                      <UserPlus size={16} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* EXISTING CHATS SECTION */}
        <div className="px-4 py-2 text-xs font-semibold text-[#8696a0] uppercase tracking-wider">
          {searchQuery ? "Matching Chats" : "Recent Chats"}
        </div>

        {filteredChats.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#8696a0]">
            {searchQuery ? "No matching chats found." : "No active chats. Search users above to start messaging!"}
          </div>
        ) : (
          <div className="divide-y divide-[#222d34]/30">
            {filteredChats.map((chat) => {
              const isSelected = selectedChatId === chat.id;
              
              // Identify if contact is online
              const otherUser = chat.participants.find((p) => p.id !== me.id);
              const isOnline = otherUser?.status === "online";
              
              // Text payload
              const lastMsgText = chat.lastMessage 
                ? (chat.lastMessage.isImage ? "🎨 Photo" : chat.lastMessage.isCalendarEvent ? "📅 Meeting Link" : chat.lastMessage.text)
                : "";

              return (
                <div
                  key={chat.id}
                  onClick={() => onChatSelect(chat)}
                  className={cn(
                    "flex items-center p-4 hover:bg-[#202c33] cursor-pointer transition-all duration-200 border-l-4 border-transparent",
                    isSelected && "bg-[#2a3942] border-[#00a884]"
                  )}
                >
                  <div className="relative flex-shrink-0">
                    <img
                      src={chat.avatar}
                      alt={chat.name}
                      className="w-12 h-12 rounded-full object-cover border border-[#222d34]"
                    />
                    {isOnline && (
                      <div className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-[#00a884] rounded-full border-[2.5px] border-[#111b21]" />
                    )}
                  </div>

                  <div className="ml-3 flex-1 overflow-hidden">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-semibold text-[#e9edef] truncate">{chat.name}</p>
                      <p className="text-[10px] text-[#8696a0]">{chat.lastMessage?.timestamp}</p>
                    </div>

                    <div className="flex items-center justify-between mt-1">
                      <p className="text-xs text-[#8696a0] truncate pr-4 max-w-[200px]">
                        {chat.lastMessage?.senderId === me.id ? "You: " : ""}
                        {lastMsgText}
                      </p>
                      
                      {chat.unreadCount && chat.unreadCount > 0 ? (
                        <div className="min-w-[18px] h-[18px] bg-[#00a884] text-[#111b21] text-[10px] font-bold rounded-full flex items-center justify-center px-1">
                          {chat.unreadCount}
                        </div>
                      ) : null}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Profile Settings Modal */}
      {showProfile && (
        <ProfileManager 
          isOpen={showProfile}
          onClose={() => {
            setShowProfile(false);
            loadChats(); // Reload in case profile pic changed
          }}
        />
      )}

      {/* New Chat Creator Modal */}
      {showNewChat && (
        <NewChatCreator
          onChatCreated={(chat) => {
            setShowNewChat(false);
            onChatSelect(chat);
            loadChats();
          }}
          onClose={() => setShowNewChat(false)}
        />
      )}
    </div>
  );
};

export default Sidebar;
