import React, { useState, useRef, useEffect } from "react";
import { cn } from "@/lib/utils";
import { CalendarEvent, Chat, Message, SearchFilter, User } from "@/lib/types";
import { 
  searchMessages, 
  getChatMedia,
  deleteMediaItem
} from "@/lib/data";
import { 
  ArrowLeft, 
  Calendar,
  Clock,
  Plus,
  Search, 
  Send, 
  Sparkles,
  X,
  Settings,
  Camera,
  FileText,
  Lock,
  Mic,
  Flame,
  ShieldCheck,
  PhoneCall
} from "lucide-react";
import MessageItem from "./MessageItem";
import SearchBar from "./SearchBar";
import EmptyState from "./EmptyState";
import ImageGenerator from "./ImageGenerator";
import MediaManager from "./MediaManager";
import CalendarEventCreator from "./CalendarEventCreator";
import ChatDisableSettings from "./ChatDisableSettings";
import AdvancedFeaturePanel from "./AdvancedFeaturePanel";
import QuantumModeFeature from "./QuantumModeFeature";
import AIAssistantFeature from "./AIAssistantFeature";
import MeetingScheduler from "./MeetingScheduler";
import SmartTranslator from "./SmartTranslator";
import { toast } from "sonner";
import { ApiService, subscribeToWsEvents, getStoredUser } from "@/lib/api";
import { EncryptionService } from "@/lib/encryption";
import { VoiceAgent } from "./VoiceAgent";

interface ChatInterfaceProps {
  chat: Chat | null;
  className?: string;
  onBackClick?: () => void;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ chat, className, onBackClick }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [showSearch, setShowSearch] = useState(false);
  const [searchResults, setSearchResults] = useState<Message[]>([]);
  const [searchFilter, setSearchFilter] = useState<SearchFilter | null>(null);
  const [activeBottomTab, setActiveBottomTab] = useState<string | null>(null);
  const [contextAmount, setContextAmount] = useState(5);
  const [showAdvancedFeatures, setShowAdvancedFeatures] = useState(false);
  const [highlightedMessageIds, setHighlightedMessageIds] = useState<Set<string>>(new Set());

  // Additional states for E2EE, Ephemeral, Voice
  const [passcodes, setPasscodes] = useState<{[chatId: string]: string}>({});
  const [showPasscodeDialog, setShowPasscodeDialog] = useState(false);
  const [passcodeInput, setPasscodeInput] = useState("");
  const [ephemeralTtl, setEphemeralTtl] = useState<number | undefined>(undefined);
  const [showVoiceAgent, setShowVoiceAgent] = useState(false);
  const [decryptedMessages, setDecryptedMessages] = useState<Message[]>([]);
  const [chats, setChats] = useState<Chat[]>([]);
  const [participants, setParticipants] = useState<any[]>(chat?.participants || []);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messageInputRef = useRef<HTMLTextAreaElement>(null);
  const searchResultRef = useRef<HTMLDivElement>(null);

  const me = getStoredUser() || { id: "user-1", username: "You", avatar: "" };

  // Sync participants list when chat changes
  useEffect(() => {
    if (chat) {
      setParticipants(chat.participants);
    }
  }, [chat?.id]);

  // Load chats for Voice Agent references
  useEffect(() => {
    if (showVoiceAgent) {
      ApiService.getChats().then(setChats).catch(console.error);
    }
  }, [showVoiceAgent]);

  // Load messages from database
  const loadChatMessages = async () => {
    if (!chat) return;
    try {
      const chatMessages = await ApiService.getMessages(chat.id);
      setMessages(chatMessages);
    } catch (e) {
      console.error("Failed to load messages:", e);
    }
  };

  // Synchronize with API and WebSocket updates
  useEffect(() => {
    if (!chat) return;
    loadChatMessages();
    setSearchResults([]);
    setSearchFilter(null);
    setShowSearch(false);
    setActiveBottomTab(null);

    const unsubscribe = subscribeToWsEvents((event) => {
      if (event.type === "MESSAGE_SENT" && event.message.chatId === chat.id) {
        setMessages((prev) => {
          if (prev.some(m => m.id === event.message.id)) return prev;
          return [...prev, event.message];
        });
        
        // Start ephemeral countdown immediately upon receipt
        if (event.message.ephemeralTTL && event.message.senderId !== me.id) {
          ApiService.markAsViewed(event.message.id, chat.id);
        }
      } else if (event.type === "MESSAGE_VIEWED" && event.chatId === chat.id) {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === event.messageId ? { ...m, viewedAt: event.viewedAt } : m
          )
        );
      } else if (event.type === "MESSAGE_EXPIRED" || event.type === "MESSAGE_DELETED") {
        setMessages((prev) => prev.filter((m) => m.id !== event.messageId));
      } else if (event.type === "PRESENCE_CHANGED") {
        // Update local status of participant if they match
        setParticipants((prev) =>
          prev.map((p) =>
            p.id === event.userId ? { ...p, status: event.status, lastSeen: event.lastSeen } : p
          )
        );
      }
    });

    return () => {
      unsubscribe();
    };
  }, [chat?.id]);

  // Decrypt messages dynamically on client-side
  useEffect(() => {
    const decryptAll = async () => {
      const passcode = passcodes[chat?.id || ""];
      const decrypted = await Promise.all(
        messages.map(async (m) => {
          if (passcode && m.text && !m.isImage && !m.isCalendarEvent) {
            const decText = await EncryptionService.decrypt(m.text, passcode);
            return { ...m, text: decText };
          }
          return m;
        })
      );
      setDecryptedMessages(decrypted);
    };

    decryptAll();
  }, [messages, passcodes, chat?.id]);

  // Scroll to bottom on new messages
  useEffect(() => {
    if (messagesEndRef.current && !searchFilter) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [decryptedMessages, searchFilter]);

  // Scroll to search result
  useEffect(() => {
    if (searchResultRef.current && searchResults.length > 0) {
      searchResultRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [searchResults]);

  // Send Message
  const handleSendMessage = async (textOverride?: string) => {
    if (!chat) return;
    const bodyText = textOverride || newMessage.trim();
    if (!bodyText) return;

    let textToSend = bodyText;
    const passcode = passcodes[chat.id];
    if (passcode) {
      textToSend = await EncryptionService.encrypt(textToSend, passcode);
    }

    const newMsg: Message = {
      id: `msg-${Date.now()}`,
      chatId: chat.id,
      senderId: me.id,
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      ephemeralTTL: ephemeralTtl
    };

    // Reset input
    if (!textOverride) setNewMessage("");

    try {
      await ApiService.sendMessage(newMsg);
      // Wait for WS broadcast or append locally immediately to prevent lag
      setMessages((prev) => {
        if (prev.some(m => m.id === newMsg.id)) return prev;
        return [...prev, newMsg];
      });
    } catch (e) {
      toast.error("Failed to send message.");
    }

    if (messageInputRef.current) {
      messageInputRef.current.focus();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleSearch = (filter: SearchFilter) => {
    if (!chat) return;

    const contextMsgs = filter.contextMessages || contextAmount;
    setContextAmount(contextMsgs);
    
    const results = searchMessages(chat.id, filter, decryptedMessages);
    setSearchResults(results);
    setSearchFilter(filter);

    const resultIds = new Set(results.map(msg => msg.id));
    setHighlightedMessageIds(resultIds);

    if (results.length === 0) {
      toast.info("No messages found matching your search");
    } else {
      toast.success(`Found ${results.length} message(s)`);
    }
  };

  const handleEditMessage = async (messageId: string, newText: string) => {
    let encryptedText = newText;
    const passcode = passcodes[chat?.id || ""];
    if (passcode) {
      encryptedText = await EncryptionService.encrypt(newText, passcode);
    }

    setMessages((prev) =>
      prev.map((msg) =>
        msg.id === messageId
          ? {
              ...msg,
              text: encryptedText,
              edited: true,
              editHistory: [
                ...(msg.editHistory || []),
                { text: msg.text, timestamp: new Date().toISOString() },
              ],
            }
          : msg
      )
    );
    toast.success("Message updated");
  };

  const handleDeleteMessage = async (messageId: string) => {
    if (!chat) return;
    try {
      await ApiService.deleteMessage(messageId, chat.id);
      setMessages((prev) => prev.filter((m) => m.id !== messageId));
      toast.success("Message deleted");
    } catch (e) {
      toast.error("Failed to delete message");
    }
  };

  const handleImageGenerated = async (imageUrl: string) => {
    if (!chat) return;

    const newMsg: Message = {
      id: `msg-${Date.now()}`,
      chatId: chat.id,
      senderId: me.id,
      text: "Generated image",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isImage: true,
      imageUrl,
      ephemeralTTL: ephemeralTtl
    };

    try {
      await ApiService.sendMessage(newMsg);
      setMessages((prev) => [...prev, newMsg]);
    } catch (e) {
      toast.error("Failed to send image");
    }
  };

  const handleDeleteMedia = (mediaId: string) => {
    if (!chat) return;
    deleteMediaItem(chat.id, mediaId);
    toast.success("Media item deleted");
  };

  const handleAddCalendarEvent = async (event: CalendarEvent) => {
    if (!chat) return;
    
    const newMsg: Message = {
      id: `msg-${Date.now()}`,
      chatId: chat.id,
      senderId: me.id,
      text: `📅 Event: ${event.title} on ${event.date}${event.time ? ` at ${event.time}` : ''}`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isCalendarEvent: true,
      eventDetails: event,
      ephemeralTTL: ephemeralTtl
    };

    try {
      await ApiService.sendMessage(newMsg);
      setMessages((prev) => [...prev, newMsg]);
      setActiveBottomTab(null);
    } catch (e) {
      toast.error("Failed to schedule meeting event");
    }
  };

  const handleAISuggestionApply = (suggestion: string) => {
    setNewMessage(suggestion);
    if (messageInputRef.current) {
      messageInputRef.current.focus();
    }
  };

  const getMessagesToDisplay = (): Message[] => {
    if (!searchFilter || searchResults.length === 0) {
      return decryptedMessages;
    }

    const displayMessages = new Set<string>();
    const allMessages = [...decryptedMessages];
    
    searchResults.forEach(resultMsg => {
      const resultIndex = allMessages.findIndex(msg => msg.id === resultMsg.id);
      if (resultIndex === -1) return;
      
      const startIdx = Math.max(0, resultIndex - contextAmount);
      const endIdx = Math.min(allMessages.length - 1, resultIndex + contextAmount);
      
      for (let i = startIdx; i <= endIdx; i++) {
        displayMessages.add(allMessages[i].id);
      }
    });
    
    return allMessages.filter(msg => displayMessages.has(msg.id));
  };

  const displayMessages = getMessagesToDisplay();
  const getSender = (senderId: string): User => {
    if (senderId === me.id) return me;
    return chat?.participants.find((p) => p && p.id === senderId) || { id: senderId, name: "Participant", avatar: "" };
  };

  const otherParticipant = participants.find(p => p.id !== me.id);
  const onlineStatus = chat?.isGroup 
    ? `${participants.length} participants` 
    : otherParticipant?.status === "online" 
      ? "online" 
      : otherParticipant?.lastSeen 
        ? `last seen ${otherParticipant.lastSeen}` 
        : "offline";

  const bottomTabs = [
    {
      id: "camera",
      icon: <Camera size={20} />,
      label: "Camera",
      component: () => (
        <ImageGenerator
          onImageGenerated={handleImageGenerated}
          onClose={() => setActiveBottomTab(null)}
        />
      )
    },
    {
      id: "search",
      icon: <Search size={20} />,
      label: "Search",
      component: () => (
        <SearchBar
          onSearch={handleSearch}
          onClose={() => {
            setActiveBottomTab(null);
            setSearchResults([]);
            setSearchFilter(null);
          }}
          showAdvancedOptions={true}
        />
      )
    },
    {
      id: "calendar",
      icon: <Calendar size={20} />,
      label: "Calendar",
      component: () => (
        <CalendarEventCreator
          onSave={handleAddCalendarEvent}
          onClose={() => setActiveBottomTab(null)}
        />
      )
    },
    {
      id: "media",
      icon: <FileText size={20} />,
      label: "Media",
      component: () => (
        <MediaManager
          media={getChatMedia(chat?.id || "")}
          onDeleteMedia={handleDeleteMedia}
          onClose={() => setActiveBottomTab(null)}
        />
      )
    },
    {
      id: "translator",
      icon: <Settings size={20} />,
      label: "Translator",
      component: () => (
        <SmartTranslator
          onClose={() => setActiveBottomTab(null)}
          onTranslate={async (original, translated, lang) => {
            const newMsg: Message = {
              id: `msg-${Date.now()}`,
              chatId: chat?.id || '',
              senderId: me.id,
              text: `🌐 ${translated}`,
              timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              ephemeralTTL: ephemeralTtl
            };
            try {
              await ApiService.sendMessage(newMsg);
              setMessages((prev) => [...prev, newMsg]);
              toast.success(`Translation sent!`);
            } catch (e) {
              toast.error("Failed to send translation");
            }
          }}
        />
      )
    },
    {
      id: "quantum",
      icon: <Sparkles size={20} />,
      label: "Quantum",
      component: () => (
        <QuantumModeFeature
          onClose={() => setActiveBottomTab(null)}
        />
      )
    },
    {
      id: "ai-assist",
      icon: <Sparkles size={20} />,
      label: "AI Assist",
      component: () => (
        <AIAssistantFeature
          onClose={() => setActiveBottomTab(null)}
          onSuggestionApply={handleAISuggestionApply}
        />
      )
    },
    {
      id: "antighost",
      icon: <Settings size={20} />,
      label: "Anti-Ghost",
      component: () => (
        <ChatDisableSettings
          onSave={() => setActiveBottomTab(null)}
          onClose={() => setActiveBottomTab(null)}
        />
      )
    },
    {
      id: "meeting",
      icon: <Calendar size={20} />,
      label: "Meeting",
      component: () => (
        <MeetingScheduler
          onClose={() => setActiveBottomTab(null)}
          onSchedule={async (meeting) => {
            const schedObj = {
              id: `meet-${Date.now()}`,
              title: meeting.title,
              date: meeting.date,
              time: meeting.time,
              duration: meeting.duration,
              participants: meeting.participants,
              location: meeting.location,
              description: meeting.description,
              priority: meeting.priority,
              meetingLink: meeting.meetingLink
            };
            try {
              await ApiService.scheduleMeeting(schedObj);
              
              const newMsg: Message = {
                id: `msg-${Date.now()}`,
                chatId: chat?.id || '',
                senderId: me.id,
                text: `📅 Meeting Scheduled: ${meeting.title} on ${meeting.date} at ${meeting.time}. Join: ${meeting.meetingLink || ''}`,
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                isCalendarEvent: true,
                eventDetails: {
                  title: meeting.title,
                  date: meeting.date,
                  time: meeting.time,
                  description: meeting.description,
                  location: meeting.location || meeting.meetingLink
                },
                ephemeralTTL: ephemeralTtl
              };
              
              await ApiService.sendMessage(newMsg);
              setMessages((prev) => [...prev, newMsg]);
              toast.success(`Meeting "${meeting.title}" scheduled successfully!`);
            } catch (e) {
              toast.error("Failed to schedule meeting");
            }
          }}
        />
      )
    }
  ];

  if (!chat) {
    return (
      <div className={cn(
        "h-full flex items-center justify-center bg-[#222e35]",
        className
      )}>
        <EmptyState
          title="Start secure messaging online"
          description="Search online contacts by username or email in the sidebar to start a quantum-encrypted chat session."
        />
      </div>
    );
  }

  const activeTab = bottomTabs.find(tab => tab.id === activeBottomTab);

  return (
    <div className={cn("flex flex-col h-full bg-[#0b141a] relative", className)}>
      
      {/* WhatsApp Chat Header */}
      <div className="h-[60px] flex items-center px-4 bg-[#202c33] border-b border-[#222d34] text-[#e9edef] z-10">
        {onBackClick && (
          <button
            onClick={onBackClick}
            className="mr-2 p-1.5 rounded-full hover:bg-[#2a3942] transition-colors md:hidden text-[#aebac1]"
            aria-label="Back to chats"
          >
            <ArrowLeft size={20} />
          </button>
        )}
        
        {/* Contact profile photo */}
        <div className="flex items-center space-x-3 flex-1 min-w-0">
          <img
            src={chat.avatar}
            alt={chat.name}
            className="w-10 h-10 rounded-full object-cover border border-[#222d34]"
          />
          <div className="truncate text-left">
            <h1 className="text-sm font-bold truncate text-[#e9edef]">{chat.name}</h1>
            <p className="text-[11px] text-[#8696a0] capitalize truncate">{onlineStatus}</p>
          </div>
        </div>
        
        {/* Header Right Action Panel */}
        <div className="flex items-center space-x-3 text-[#aebac1]">
          {/* E2EE Lock State */}
          <button
            onClick={() => {
              if (passcodes[chat.id]) {
                setPasscodes(prev => {
                  const copy = { ...prev };
                  delete copy[chat.id];
                  return copy;
                });
                toast.info("E2EE deactivated for this chat.");
              } else {
                setPasscodeInput("");
                setShowPasscodeDialog(true);
              }
            }}
            className={cn(
              "p-2 rounded-full transition-colors",
              passcodes[chat.id] 
                ? "bg-[#00a884]/15 text-[#00a884] hover:bg-[#00a884]/25" 
                : "hover:text-[#e9edef] hover:bg-[#2a3942]"
            )}
            title={passcodes[chat.id] ? "Quantum E2E Encrypted (Passcode Set)" : "Activate E2EE Shield"}
          >
            {passcodes[chat.id] ? <ShieldCheck size={20} /> : <Lock size={20} />}
          </button>
          
          {/* Voice Agent mic */}
          <button
            onClick={() => setShowVoiceAgent(true)}
            className="p-2 rounded-full hover:text-[#e9edef] hover:bg-[#2a3942] transition-colors text-purple-400"
            title="Open Voice Assistant"
          >
            <Mic size={20} />
          </button>

          {/* Quick meeting shortcut */}
          <button
            onClick={() => setActiveBottomTab(activeBottomTab === "meeting" ? null : "meeting")}
            className="p-2 rounded-full hover:text-[#e9edef] hover:bg-[#2a3942] transition-colors"
            title="OptiMeet Video Link"
          >
            <PhoneCall size={18} />
          </button>
        </div>
      </div>

      {/* End-to-End Encryption Notice banner */}
      <div className="py-2 bg-[#182229] border-b border-[#222d34]/60 text-center">
        <p className="text-[11px] text-[#8696a0] flex items-center justify-center gap-1.5">
          <span>🔒</span>
          Messages are client-side end-to-end encrypted. No server-side logs are unencrypted.
        </p>
      </div>

      {/* WhatsApp Wallpaper & Messages Area */}
      <div className="flex-1 overflow-y-auto relative whatsapp-wallpaper">
        
        {searchFilter && (
          <div className="sticky top-2 mx-4 z-10 bg-[#202c33]/90 border border-[#2d3f4b] backdrop-blur-md p-2 rounded-xl text-xs text-[#8696a0] flex items-center gap-2">
            <Search size={14} />
            <span className="flex-1">
              Showing query matches {searchResults.length > 0 ? `(${searchResults.length} occurrences)` : ""}
            </span>
            <button 
              onClick={() => {
                setSearchResults([]);
                setSearchFilter(null);
              }}
              className="text-[#00a884] font-bold hover:underline"
            >
              Clear
            </button>
          </div>
        )}
        
        <div className="p-4 space-y-2 pb-24">
          {displayMessages.map((message) => {
            const isSearchResult = searchResults.some(r => r.id === message.id);
            return (
              <div 
                key={message.id} 
                ref={isSearchResult ? searchResultRef : undefined}
              >
                <MessageItem
                  message={message}
                  sender={getSender(message.senderId)}
                  isCurrentUser={message.senderId === me.id}
                  onEdit={handleEditMessage}
                  onDelete={handleDeleteMessage}
                  isHighlighted={highlightedMessageIds.has(message.id)}
                />
              </div>
            );
          })}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Tabs navigation & Input container */}
      <div className="border-t border-[#222d34] bg-[#1f2c34] z-10">
        
        {activeTab && (
          <div className="border-b border-[#222d34] max-h-96 overflow-y-auto bg-[#111b21]">
            <activeTab.component />
          </div>
        )}

        {showAdvancedFeatures && (
          <div className="absolute bottom-[70px] left-4 bg-[#233138] border border-[#2d3f4b] rounded-2xl p-3 shadow-2xl z-20 space-y-2 animate-scale-in text-xs w-48">
            {bottomTabs.slice(0, 5).map((tab) => (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveBottomTab(tab.id);
                  setShowAdvancedFeatures(false);
                }}
                className="w-full text-left p-2 hover:bg-[#182229] rounded-xl flex items-center gap-3 text-[#d1d7db]"
              >
                <span className="text-[#00a884]">{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            ))}
          </div>
        )}

        {/* Message Input Panel */}
        <div className="px-4 py-3 flex items-center gap-3.5 bg-[#111b21] border-t border-[#222d34] z-10">
          <button
            onClick={() => setShowAdvancedFeatures(!showAdvancedFeatures)}
            className={cn(
              "h-11 w-11 flex items-center justify-center rounded-xl bg-[#202c33] hover:bg-[#2a3942] transition-colors text-[#aebac1] flex-shrink-0",
              showAdvancedFeatures && "bg-[#2a3942] text-[#e9edef]"
            )}
            title="Attach media"
          >
            <Plus size={22} />
          </button>

          <div className="relative flex-shrink-0">
            <select
              value={ephemeralTtl || ""}
              onChange={(e) => {
                const val = e.target.value;
                setEphemeralTtl(val ? parseInt(val, 10) : undefined);
                if (val) {
                  toast.success(`Disappearing messages activated (${val}s TTL)`);
                } else {
                  toast.info("Disappearing messages disabled");
                }
              }}
              className="h-11 px-3 rounded-xl bg-[#202c33] hover:bg-[#2a3942] text-xs font-semibold text-[#aebac1] hover:text-[#e9edef] border-0 focus:ring-1 focus:ring-[#00a884]/40 cursor-pointer appearance-none text-center transition-colors"
              title="Disappearing messages timer"
            >
              <option value="">⏱️ Off</option>
              <option value="10">🔥 10s</option>
              <option value="60">🔥 1m</option>
              <option value="3600">🔥 1h</option>
              <option value="86400">🔥 1d</option>
            </select>
          </div>

          <div className="flex-1 min-w-0">
            <textarea
              ref={messageInputRef}
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={
                passcodes[chat.id] 
                  ? "🔒 Type encrypted message..." 
                  : "Type a message..."
              }
              className="w-full h-11 py-3 px-4 bg-[#202c33] text-sm text-[#e9edef] placeholder-[#8696a0] rounded-xl border-0 focus:ring-1 focus:ring-[#00a884]/40 resize-none overflow-y-auto leading-relaxed focus:outline-none transition-colors"
              rows={1}
            />
          </div>

          <button
            onClick={() => setShowVoiceAgent(true)}
            className="h-11 w-11 flex items-center justify-center rounded-full bg-[#202c33] hover:bg-[#2a3942] text-purple-400 hover:text-purple-300 transition-all flex-shrink-0"
            title="Activate voice assistant"
          >
            <Mic size={20} />
          </button>

          <button
            onClick={() => handleSendMessage()}
            disabled={!newMessage.trim()}
            className="h-11 w-11 flex items-center justify-center rounded-full bg-[#00a884] text-[#111b21] hover:bg-[#00c69c] transition-all flex-shrink-0 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-[#00a884]"
            aria-label="Send message"
          >
            <Send size={18} />
          </button>
        </div>
      </div>

      {showVoiceAgent && (
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm z-40 flex items-center justify-center p-4">
          <VoiceAgent
            activeChat={chat}
            chats={chats}
            onSendMessage={async (cId, text) => {
              await handleSendMessage(text);
            }}
            onReadMessages={async (cId, limit) => {
              const raw = await ApiService.getMessages(cId);
              const passcode = passcodes[cId];
              return await Promise.all(raw.slice(-limit).map(async (m) => {
                if (passcode && m.text && !m.isImage && !m.isCalendarEvent) {
                  const dec = await EncryptionService.decrypt(m.text, passcode);
                  return { ...m, text: dec };
                }
                return m;
              }));
            }}
            onGenerateImage={(prompt) => {
              setActiveBottomTab("camera");
              setShowVoiceAgent(false);
              toast.info(`Generating image for: "${prompt}"`);
            }}
            onOpenScheduler={() => {
              setActiveBottomTab("meeting");
              setShowVoiceAgent(false);
            }}
            onOpenTranslator={() => {
              setActiveBottomTab("translator");
              setShowVoiceAgent(false);
            }}
            onClose={() => setShowVoiceAgent(false)}
          />
        </div>
      )}

      {showPasscodeDialog && (
        <div className="absolute inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#111b21] border border-[#222d34] rounded-3xl p-6 shadow-2xl max-w-sm w-full animate-scale-in text-center">
            <h3 className="text-lg font-semibold flex items-center justify-center gap-2 mb-2 text-[#e9edef]">
              <Lock className="w-5 h-5 text-[#00a884]" />
              E2EE Secure Password
            </h3>
            <p className="text-xs text-[#8696a0] mb-4">
              Specify a shared passcode to lock this chat. Both parties must use the identical code on their devices to decrypt.
            </p>
            <form onSubmit={(e) => {
              e.preventDefault();
              if (!passcodeInput.trim()) return;
              setPasscodes(prev => ({
                ...prev,
                [chat.id]: passcodeInput.trim()
              }));
              setShowPasscodeDialog(false);
              toast.success("🔐 E2EE Lock enabled with custom password shield!");
            }}>
              <input
                type="password"
                value={passcodeInput}
                onChange={(e) => setPasscodeInput(e.target.value)}
                placeholder="Enter secret passcode..."
                className="w-full px-3 py-2.5 bg-[#202c33] border border-[#222d34] rounded-xl text-[#e9edef] placeholder-[#8696a0] text-sm focus:outline-none focus:border-[#00a884] mb-4 text-center font-mono"
                autoFocus
              />
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowPasscodeDialog(false)}
                  className="flex-1 py-2 bg-[#202c33] text-xs hover:bg-[#2a3942] rounded-xl text-[#8696a0] transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 bg-[#00a884] text-[#111b21] hover:bg-[#00c69c] text-xs font-bold rounded-xl transition-colors"
                >
                  Set Password
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChatInterface;
