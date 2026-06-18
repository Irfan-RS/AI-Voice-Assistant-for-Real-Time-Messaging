
import React, { useState } from 'react';
import { ChatMedia } from '@/lib/types';
import { cn } from '@/lib/utils';
import { File, Image, Trash, Video, X } from 'lucide-react';
import { toast } from 'sonner';

interface MediaManagerProps {
  media: ChatMedia[];
  onClose: () => void;
  onDeleteMedia: (mediaId: string) => void;
  className?: string;
}

const MediaManager: React.FC<MediaManagerProps> = ({
  media,
  onClose,
  onDeleteMedia,
  className,
}) => {
  const [selectedType, setSelectedType] = useState<'all' | 'image' | 'video' | 'document'>('all');
  const [selectedItems, setSelectedItems] = useState<string[]>([]);

  const filteredMedia = selectedType === 'all' 
    ? media 
    : media.filter(item => item.type === selectedType);

  const toggleSelect = (id: string) => {
    if (selectedItems.includes(id)) {
      setSelectedItems(prev => prev.filter(itemId => itemId !== id));
    } else {
      setSelectedItems(prev => [...prev, id]);
    }
  };

  const handleDeleteSelected = () => {
    if (selectedItems.length === 0) return;
    
    selectedItems.forEach(id => {
      onDeleteMedia(id);
    });
    
    toast.success(`Deleted ${selectedItems.length} item(s)`);
    setSelectedItems([]);
  };

  const getMediaIcon = (type: string) => {
    switch (type) {
      case 'image':
        return <Image size={20} />;
      case 'video':
        return <Video size={20} />;
      case 'document':
        return <File size={20} />;
      default:
        return <File size={20} />;
    }
  };

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div className={cn("bg-background border rounded-xl p-4 animate-fade-in", className)}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-medium">Media Manager</h3>
        <button
          onClick={onClose}
          className="p-1.5 rounded-full hover:bg-secondary transition-colors"
          aria-label="Close media manager"
        >
          <X size={18} />
        </button>
      </div>

      <div className="flex space-x-2 mb-4">
        <button
          onClick={() => setSelectedType('all')}
          className={cn(
            "px-3 py-1.5 rounded-lg text-sm",
            selectedType === 'all' 
              ? "bg-primary text-primary-foreground" 
              : "bg-secondary hover:bg-secondary/80"
          )}
        >
          All
        </button>
        <button
          onClick={() => setSelectedType('image')}
          className={cn(
            "px-3 py-1.5 rounded-lg text-sm flex items-center",
            selectedType === 'image' 
              ? "bg-primary text-primary-foreground" 
              : "bg-secondary hover:bg-secondary/80"
          )}
        >
          <Image size={14} className="mr-1" /> Images
        </button>
        <button
          onClick={() => setSelectedType('video')}
          className={cn(
            "px-3 py-1.5 rounded-lg text-sm flex items-center",
            selectedType === 'video' 
              ? "bg-primary text-primary-foreground" 
              : "bg-secondary hover:bg-secondary/80"
          )}
        >
          <Video size={14} className="mr-1" /> Videos
        </button>
        <button
          onClick={() => setSelectedType('document')}
          className={cn(
            "px-3 py-1.5 rounded-lg text-sm flex items-center",
            selectedType === 'document' 
              ? "bg-primary text-primary-foreground" 
              : "bg-secondary hover:bg-secondary/80"
          )}
        >
          <File size={14} className="mr-1" /> Documents
        </button>
      </div>

      {selectedItems.length > 0 && (
        <div className="flex justify-between items-center mb-4 p-2 bg-secondary rounded-lg">
          <span className="text-sm">{selectedItems.length} item(s) selected</span>
          <div className="flex space-x-2">
            <button
              onClick={() => setSelectedItems([])}
              className="px-2 py-1 text-sm hover:underline"
            >
              Clear
            </button>
            <button
              onClick={handleDeleteSelected}
              className="px-2 py-1 bg-destructive text-destructive-foreground rounded-lg text-sm flex items-center"
            >
              <Trash size={14} className="mr-1" /> Delete
            </button>
          </div>
        </div>
      )}

      {filteredMedia.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground">
          No media files found
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-h-[400px] overflow-y-auto p-1">
          {filteredMedia.map((item) => (
            <div
              key={item.id}
              className={cn(
                "border rounded-lg overflow-hidden bg-secondary/50 relative group",
                selectedItems.includes(item.id) && "ring-2 ring-primary"
              )}
            >
              <div className="absolute top-2 right-2 z-10">
                <input
                  type="checkbox"
                  checked={selectedItems.includes(item.id)}
                  onChange={() => toggleSelect(item.id)}
                  className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                />
              </div>
              
              {item.type === 'image' ? (
                <div className="aspect-square">
                  <img
                    src={item.url}
                    alt={item.name}
                    className="w-full h-full object-cover"
                  />
                </div>
              ) : (
                <div className="aspect-square flex items-center justify-center bg-secondary">
                  {getMediaIcon(item.type)}
                </div>
              )}
              
              <div className="p-2">
                <p className="text-sm font-medium truncate">{item.name}</p>
                <div className="flex justify-between items-center mt-1">
                  <span className="text-xs text-muted-foreground">{formatSize(item.size)}</span>
                  <span className="text-xs text-muted-foreground">{item.timestamp}</span>
                </div>
              </div>
              
              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <button
                  onClick={() => {
                    onDeleteMedia(item.id);
                    toast.success("Media deleted");
                  }}
                  className="p-2 bg-destructive text-destructive-foreground rounded-full"
                >
                  <Trash size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MediaManager;
