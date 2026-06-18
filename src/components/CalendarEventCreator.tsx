
import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { CalendarEvent } from '@/lib/types';
import { Calendar, Clock, MapPin, Save, X } from 'lucide-react';
import { toast } from 'sonner';

interface CalendarEventCreatorProps {
  onSave: (event: CalendarEvent) => void;
  onClose: () => void;
  initialData?: Partial<CalendarEvent>;
  className?: string;
}

const CalendarEventCreator: React.FC<CalendarEventCreatorProps> = ({
  onSave,
  onClose,
  initialData,
  className,
}) => {
  const [title, setTitle] = useState(initialData?.title || '');
  const [date, setDate] = useState(initialData?.date || '');
  const [time, setTime] = useState(initialData?.time || '');
  const [description, setDescription] = useState(initialData?.description || '');
  const [location, setLocation] = useState(initialData?.location || '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!title.trim()) {
      toast.error('Please enter an event title');
      return;
    }
    
    if (!date) {
      toast.error('Please select a date');
      return;
    }
    
    onSave({
      title: title.trim(),
      date,
      time: time || undefined,
      description: description.trim() || undefined,
      location: location.trim() || undefined,
    });
    
    toast.success('Event added to calendar');
  };

  return (
    <div className={cn("bg-background border rounded-xl p-4 animate-fade-in", className)}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-medium flex items-center">
          <Calendar size={18} className="text-primary mr-2" />
          Add to Calendar
        </h3>
        <button
          onClick={onClose}
          className="p-1.5 rounded-full hover:bg-secondary transition-colors"
          aria-label="Close calendar"
        >
          <X size={18} />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="event-title" className="block text-sm font-medium mb-1">
            Event Title
          </label>
          <input
            id="event-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Add title"
            className="w-full p-2 rounded-lg border bg-secondary focus:outline-none focus:ring-2 focus:ring-primary/20"
            autoFocus
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="event-date" className="block text-sm font-medium mb-1">
              Date
            </label>
            <div className="relative">
              <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground">
                <Calendar size={16} />
              </div>
              <input
                id="event-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full pl-10 p-2 rounded-lg border bg-secondary focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>
          </div>
          <div>
            <label htmlFor="event-time" className="block text-sm font-medium mb-1">
              Time (optional)
            </label>
            <div className="relative">
              <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground">
                <Clock size={16} />
              </div>
              <input
                id="event-time"
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full pl-10 p-2 rounded-lg border bg-secondary focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>
          </div>
        </div>

        <div>
          <label htmlFor="event-location" className="block text-sm font-medium mb-1">
            Location (optional)
          </label>
          <div className="relative">
            <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground">
              <MapPin size={16} />
            </div>
            <input
              id="event-location"
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Add location"
              className="w-full pl-10 p-2 rounded-lg border bg-secondary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>
        </div>

        <div>
          <label htmlFor="event-description" className="block text-sm font-medium mb-1">
            Description (optional)
          </label>
          <textarea
            id="event-description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Add description"
            className="w-full p-2 rounded-lg border bg-secondary focus:outline-none focus:ring-2 focus:ring-primary/20 resize-none min-h-[80px]"
          />
        </div>

        <div className="flex justify-end space-x-3 pt-2">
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
            Save to Calendar
          </button>
        </div>
      </form>
    </div>
  );
};

export default CalendarEventCreator;
