
import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { Clock, Save, X } from 'lucide-react';
import { toast } from 'sonner';

interface ChatDisableSettingsProps {
  onSave: (duration: number) => void;
  onClose: () => void;
  className?: string;
}

const ChatDisableSettings: React.FC<ChatDisableSettingsProps> = ({
  onSave,
  onClose,
  className,
}) => {
  const [duration, setDuration] = useState<number>(60); // 60 minutes by default
  const [unit, setUnit] = useState<'minutes' | 'hours' | 'days'>('minutes');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Convert to milliseconds
    let durationMs = duration * 60 * 1000; // minutes to ms
    
    if (unit === 'hours') {
      durationMs = duration * 60 * 60 * 1000;
    } else if (unit === 'days') {
      durationMs = duration * 24 * 60 * 60 * 1000;
    }
    
    onSave(durationMs);
    toast.success(`Chat will be disabled for ${duration} ${unit}`);
  };

  return (
    <div className={cn("bg-background border rounded-xl p-4 animate-fade-in", className)}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-medium flex items-center">
          <Clock size={18} className="text-primary mr-2" />
          Disable Chat (Anti-Ghosting)
        </h3>
        <button
          onClick={onClose}
          className="p-1.5 rounded-full hover:bg-secondary transition-colors"
          aria-label="Close settings"
        >
          <X size={18} />
        </button>
      </div>

      <div className="mb-4">
        <p className="text-sm text-muted-foreground">
          Prevent the recipient from replying to you for a specified period if they've been ignoring your messages.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="disable-duration" className="block text-sm font-medium mb-2">
            Disable Duration
          </label>
          <div className="flex space-x-2">
            <input
              id="disable-duration"
              type="number"
              min="1"
              value={duration}
              onChange={(e) => setDuration(parseInt(e.target.value) || 1)}
              className="w-20 p-2 rounded-lg border bg-secondary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
            <select
              value={unit}
              onChange={(e) => setUnit(e.target.value as 'minutes' | 'hours' | 'days')}
              className="p-2 rounded-lg border bg-secondary focus:outline-none focus:ring-2 focus:ring-primary/20"
            >
              <option value="minutes">Minutes</option>
              <option value="hours">Hours</option>
              <option value="days">Days</option>
            </select>
          </div>
        </div>

        <div className="pt-2 flex justify-end space-x-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg border bg-secondary hover:bg-secondary/80 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors flex items-center"
          >
            <Save size={16} className="mr-2" />
            Apply Settings
          </button>
        </div>
      </form>
    </div>
  );
};

export default ChatDisableSettings;
