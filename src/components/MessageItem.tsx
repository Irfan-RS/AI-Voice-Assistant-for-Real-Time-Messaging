import React, { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { Message, User } from "@/lib/types";
import { Calendar, Check, Edit, MapPin, Trash, MoreVertical, Lock, Flame } from "lucide-react";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";

interface MessageItemProps {
  message: Message;
  sender: User;
  isCurrentUser: boolean;
  onEdit?: (messageId: string, newText: string) => void;
  onDelete?: (messageId: string) => void;
  isHighlighted?: boolean;
  className?: string;
}

const MessageItem: React.FC<MessageItemProps> = ({
  message,
  sender,
  isCurrentUser,
  onEdit,
  onDelete,
  isHighlighted = false,
  className,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editedText, setEditedText] = useState(message.text);
  const [timeLeft, setTimeLeft] = useState<number | null>(null);

  // Sync edited text when message text updates
  useEffect(() => {
    setEditedText(message.text);
  }, [message.text]);

  useEffect(() => {
    if (!message.ephemeralTTL || !message.viewedAt) return;

    const calculateTimeLeft = () => {
      const viewedTime = new Date(message.viewedAt!).getTime();
      const diffSecs = (Date.now() - viewedTime) / 1000;
      const remaining = Math.max(0, Math.ceil(message.ephemeralTTL! - diffSecs));
      setTimeLeft(remaining);
    };

    calculateTimeLeft();
    const interval = setInterval(calculateTimeLeft, 1000);

    return () => clearInterval(interval);
  }, [message.ephemeralTTL, message.viewedAt]);

  const handleEdit = () => {
    if (onEdit && editedText !== message.text) {
      onEdit(message.id, editedText);
    }
    setIsEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleEdit();
    } else if (e.key === 'Escape') {
      setIsEditing(false);
      setEditedText(message.text);
    }
  };

  if (message.isDeleted) {
    return null; // Don't render deleted messages
  }

  const renderCalendarEvent = () => {
    if (!message.isCalendarEvent || !message.eventDetails) return null;
    
    const { title, date, time, location, description } = message.eventDetails;
    
    return (
      <div className="mt-2 p-3 bg-secondary/50 rounded-lg border">
        <div className="flex items-center mb-1 text-primary">
          <Calendar size={16} className="mr-2" />
          <span className="font-medium">{title}</span>
        </div>
        <div className="text-sm">
          <div>{new Date(date).toLocaleDateString()} {time && `at ${time}`}</div>
          {location && (
            <div className="flex items-center mt-1 text-muted-foreground">
              <MapPin size={14} className="mr-1" />
              {location}
            </div>
          )}
          {description && (
            <div className="mt-1 text-muted-foreground">
              {description}
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div
      className={cn(
        "group flex w-full mb-4 animate-fade-in",
        isCurrentUser ? "justify-end" : "justify-start",
        isHighlighted && "bg-yellow-50 -mx-4 px-4 py-2 rounded-lg",
        className
      )}
    >
      {!isCurrentUser && (
        <div className="mr-2 flex-shrink-0">
          <img
            src={sender.avatar}
            alt={sender.name}
            className="w-8 h-8 rounded-full"
          />
        </div>
      )}
      <div
        className={cn(
          "max-w-[80%] relative",
          isCurrentUser ? "items-end" : "items-start"
        )}
      >
        {!isCurrentUser && (
          <div className="text-xs text-muted-foreground mb-1">{sender.name}</div>
        )}
        <div
          className={cn(
            "relative p-3 rounded-xl",
            isCurrentUser
              ? "whatsapp-bubble-sent"
              : "whatsapp-bubble-received",
            message.isImage && "p-1 overflow-hidden"
          )}
        >
          {isEditing ? (
            <div className="min-w-[200px]">
              <textarea
                value={editedText}
                onChange={(e) => setEditedText(e.target.value)}
                onKeyDown={handleKeyDown}
                className="w-full p-2 rounded border focus:outline-none focus:ring-2 focus:ring-primary text-foreground bg-background"
                autoFocus
              />
              <div className="flex justify-end mt-2 space-x-2">
                <button
                  onClick={() => {
                    setIsEditing(false);
                    setEditedText(message.text);
                  }}
                  className="p-1 rounded hover:bg-white/10"
                >
                  Cancel
                </button>
                <button
                  onClick={handleEdit}
                  className="p-1 rounded bg-primary/20 hover:bg-primary/30 text-primary"
                >
                  Save
                </button>
              </div>
            </div>
          ) : message.isImage ? (
            <div className="relative group/image">
              <img
                src={message.imageUrl}
                alt="Generated image"
                className="max-w-full rounded-lg"
              />
              <a
                href={message.imageUrl}
                download={`smart-chat-image-${message.id}.jpg`}
                target="_blank"
                rel="noreferrer"
                className="absolute top-2 right-2 p-1.5 bg-black/60 hover:bg-black/80 rounded-xl text-white opacity-0 group-hover/image:opacity-100 transition-all text-xs font-semibold flex items-center gap-1 active:scale-95 shadow-md"
                title="Save Image to Device"
              >
                💾 Save
              </a>
            </div>
          ) : !message.isCalendarEvent && message.text.startsWith("[E2EE]") ? (
            <div className="flex items-center space-x-2 text-xs italic opacity-85 select-none font-sans py-1">
              <Lock size={14} className="text-muted-foreground animate-pulse" />
              <span>Encrypted Message (Enter passcode to decrypt)</span>
            </div>
          ) : (
            <p className="whitespace-pre-wrap break-words">{message.text}</p>
          )}
          
          {renderCalendarEvent()}
        </div>
        <div className="flex items-center mt-1">
          <span className="text-xs text-muted-foreground">
            {message.timestamp}
            {message.edited && " (edited)"}
          </span>
          {message.ephemeralTTL && !message.viewedAt && (
            <span className="text-[10px] text-muted-foreground/60 flex items-center gap-1 mt-0.5 ml-2 font-mono">
              ⏱️ disappearing
            </span>
          )}
          {message.ephemeralTTL && message.viewedAt && timeLeft !== null && (
            <span className="text-[10px] text-orange-500 font-bold flex items-center gap-1 mt-0.5 ml-2 font-mono animate-pulse">
              🔥 expires {timeLeft}s
            </span>
          )}
          {isCurrentUser && !isEditing && (
            <div className="ml-2 opacity-0 group-hover:opacity-100 transition-opacity">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    className="p-1 rounded-full hover:bg-secondary transition-colors"
                    aria-label="Message options"
                  >
                    <MoreVertical size={14} />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="bg-white shadow-lg rounded-xl border">
                  <DropdownMenuItem
                    className="cursor-pointer flex items-center"
                    onClick={() => setIsEditing(true)}
                  >
                    <Edit size={14} className="mr-2" />
                    Edit
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className="cursor-pointer text-destructive flex items-center"
                    onClick={() => onDelete?.(message.id)}
                  >
                    <Trash size={14} className="mr-2" />
                    Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          )}
          {isCurrentUser && (
            <div className="ml-2">
              <Check
                size={14}
                className={cn(
                  "text-muted-foreground/50",
                  message.id === "msg-1-8" && "text-blue-500"
                )}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MessageItem;
