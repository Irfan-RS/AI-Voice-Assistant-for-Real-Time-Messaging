
import React, { useState, useRef, useEffect } from "react";
import { Calendar, Clock, Filter, Search, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { SearchFilter } from "@/lib/types";

interface SearchBarProps {
  onSearch: (filter: SearchFilter) => void;
  onClose: () => void;
  showAdvancedOptions?: boolean;
  className?: string;
}

const SearchBar: React.FC<SearchBarProps> = ({ onSearch, onClose, showAdvancedOptions = false, className }) => {
  const [keyword, setKeyword] = useState("");
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [day, setDay] = useState("");
  const [contextMessages, setContextMessages] = useState(5); // Default 5 messages for context
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, []);

  const handleSearch = () => {
    if (keyword || date || time || day) {
      onSearch({
        keyword: keyword || undefined,
        date: date || undefined,
        time: time || undefined,
        day: day || undefined,
        contextMessages
      });
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSearch();
    } else if (e.key === "Escape") {
      onClose();
    }
  };

  const handleClear = () => {
    setKeyword("");
    setDate("");
    setTime("");
    setDay("");
    if (inputRef.current) {
      inputRef.current.focus();
    }
  };

  return (
    <div className={cn(
      "p-3 bg-background border rounded-xl animate-fade-in",
      className
    )}>
      <div className="flex items-center space-x-2">
        <div className="flex-1 relative">
          <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground">
            <Search size={18} />
          </div>
          <input
            ref={inputRef}
            type="text"
            placeholder="Search messages..."
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            onKeyDown={handleKeyDown}
            className="w-full pl-10 pr-10 py-2.5 bg-secondary rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
          {keyword && (
            <button
              onClick={handleClear}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground"
              aria-label="Clear search"
            >
              <X size={18} />
            </button>
          )}
        </div>
        <button
          onClick={handleSearch}
          className="px-4 py-2.5 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors flex items-center justify-center flex-col gap-1"
        >
          <Search size={18} />
          <span className="text-xs">Search</span>
        </button>
        <button
          onClick={onClose}
          className="p-2.5 bg-secondary text-foreground rounded-lg hover:bg-secondary/80 transition-colors"
          aria-label="Close search"
        >
          <X size={18} />
        </button>
      </div>

      {showAdvancedOptions && (
        <div className="mt-2">
          <button
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="text-sm text-primary hover:underline flex items-center"
          >
            <Filter size={14} className="mr-1" />
            {showAdvanced ? "Hide advanced search" : "Show advanced search"}
          </button>
        </div>
      )}

      {showAdvanced && (
        <div className="grid grid-cols-2 gap-3 mt-3 animate-fade-in">
          <div className="relative">
            <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground">
              <Calendar size={16} />
            </div>
            <input
              type="text"
              placeholder="Filter by date..."
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full pl-10 py-2 bg-secondary rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>
          <div className="relative">
            <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground">
              <Clock size={16} />
            </div>
            <input
              type="text"
              placeholder="Filter by time..."
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="w-full pl-10 py-2 bg-secondary rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>
          <div className="relative col-span-2">
            <input
              type="text"
              placeholder="Filter by day (e.g., Monday, Yesterday)..."
              value={day}
              onChange={(e) => setDay(e.target.value)}
              className="w-full py-2 px-3 bg-secondary rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>
          <div className="col-span-2">
            <label className="text-sm text-muted-foreground mb-1 block">
              Context messages: {contextMessages}
            </label>
            <input
              type="range"
              min="0"
              max="10"
              value={contextMessages}
              onChange={(e) => setContextMessages(parseInt(e.target.value))}
              className="w-full"
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default SearchBar;
