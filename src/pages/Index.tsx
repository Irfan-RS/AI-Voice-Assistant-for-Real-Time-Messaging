
import React, { useState } from "react";
import Sidebar from "@/components/Sidebar";
import ChatInterface from "@/components/ChatInterface";
import { Chat } from "@/lib/types";
import { useIsMobile } from "@/hooks/use-mobile";

const Index = () => {
  const [selectedChat, setSelectedChat] = useState<Chat | null>(null);
  const [showSidebar, setShowSidebar] = useState(true);
  const isMobile = useIsMobile();

  const handleChatSelect = (chat: Chat) => {
    setSelectedChat(chat);
    // On mobile, hide sidebar after selecting a chat
    if (isMobile) {
      setShowSidebar(false);
    }
  };

  return (
    <div className="h-screen w-full flex overflow-hidden bg-background animate-fade-in">
      {/* Sidebar */}
      <div
        className={`${
          isMobile
            ? showSidebar
              ? "w-full absolute inset-0 z-20 animate-slide-in-left"
              : "hidden"
            : "w-80 md:w-[400px] border-r flex-shrink-0"
        }`}
      >
          <Sidebar
            selectedChatId={selectedChat?.id || null}
            onChatSelect={handleChatSelect}
          />
        </div>

        {/* Chat Interface */}
        <div className="flex-1 overflow-hidden min-w-0">
          {isMobile && selectedChat && !showSidebar ? (
            <div className="h-full animate-slide-in-right">
              <ChatInterface
                chat={selectedChat}
                className="h-full"
                onBackClick={() => setShowSidebar(true)}
              />
            </div>
          ) : !isMobile ? (
            <ChatInterface
              chat={selectedChat}
              className="h-full"
            />
          ) : null}

          {/* Empty state when no chat is selected on mobile */}
          {isMobile && !selectedChat && !showSidebar && (
            <div className="h-full flex items-center justify-center p-6">
              <div className="text-center">
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-primary/10 flex items-center justify-center">
                  <span className="text-2xl">💬</span>
                </div>
                <h3 className="text-lg font-medium mb-2">Start Chatting</h3>
                <p className="text-muted-foreground mb-4">Select a conversation to begin messaging</p>
                <button
                  className="px-6 py-3 bg-primary text-primary-foreground rounded-xl font-medium hover:bg-primary/90 transition-colors"
                  onClick={() => setShowSidebar(true)}
                >
                  View Conversations
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  export default Index;
