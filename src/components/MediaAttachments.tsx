
import React from 'react';
import { cn } from '@/lib/utils';
import { 
  Calendar, 
  FileText, 
  Image, 
  Paperclip, 
  Plus, 
  Sparkles, 
  Video, 
  X
} from 'lucide-react';
import { MediaOptions } from '@/lib/types';

interface MediaAttachmentsProps {
  isOpen: boolean;
  onClose: () => void;
  options: MediaOptions[];
  className?: string;
}

const MediaAttachments: React.FC<MediaAttachmentsProps> = ({
  isOpen,
  onClose,
  options,
  className,
}) => {
  if (!isOpen) return null;

  return (
    <div className={cn(
      "absolute bottom-16 left-0 p-2 bg-background border rounded-xl shadow-lg animate-slide-up",
      className
    )}>
      <div className="flex space-x-1">
        {options.map((option, index) => (
          <button
            key={index}
            onClick={() => {
              option.action();
              onClose();
            }}
            className="p-3 flex flex-col items-center justify-center rounded-lg bg-secondary hover:bg-secondary/80 transition-colors min-w-14"
          >
            <div className="text-primary mb-1">
              {option.icon}
            </div>
            <span className="text-xs text-center">{option.text}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default MediaAttachments;
