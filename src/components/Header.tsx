
import React, { useState } from "react";
import { Search, Settings, UserCircle, MoreVertical, Archive, StarIcon, Users, MessageSquarePlus, Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";
import ProfileManager from "./ProfileManager";
import { currentUser } from "@/lib/data";
import { useTheme } from "@/components/ThemeProvider";
import { toast } from "sonner";

interface HeaderProps {
  title: string;
  showSearch?: boolean;
  onSearchClick?: () => void;
  className?: string;
}

const Header: React.FC<HeaderProps> = ({
  title,
  showSearch = false,
  onSearchClick,
  className,
}) => {
  const [showProfileManager, setShowProfileManager] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const { theme, setTheme, actualTheme } = useTheme();

  const handleMenuItemClick = (action: string) => {
    setShowMenu(false);
    
    switch (action) {
      case 'newGroup':
        toast.success("New Group feature coming soon!");
        break;
      case 'newBroadcast':
        toast.success("New Broadcast feature coming soon!");
        break;
      case 'starred':
        toast.info("Starred Messages feature coming soon!");
        break;
      case 'archived':
        toast.info("Archived Chats feature coming soon!");
        break;
      case 'settings':
        toast.info("Settings panel coming soon!");
        break;
      default:
        break;
    }
  };

  const menuItems = [
    { icon: Users, label: "New Group", action: 'newGroup' },
    { icon: MessageSquarePlus, label: "New Broadcast", action: 'newBroadcast' },
    { icon: StarIcon, label: "Starred Messages", action: 'starred' },
    { icon: Archive, label: "Archived Chats", action: 'archived' },
    { icon: Settings, label: "Settings", action: 'settings' },
  ];

  return (
    <>
      <header className={cn(
        "flex items-center justify-between p-4 border-b backdrop-blur-md bg-background/80 sticky top-0 z-10",
        className
      )}>
        <div className="flex items-center space-x-3">
          <h1 className="text-xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            {title}
          </h1>
        </div>
        
        <div className="flex items-center space-x-2">
          {showSearch && (
            <button 
              onClick={onSearchClick}
              className="p-2 rounded-full hover:bg-secondary transition-colors duration-200"
              aria-label="Search messages"
            >
              <Search size={20} />
            </button>
          )}
          
          {/* Theme Toggle */}
          <button 
            onClick={() => setTheme(actualTheme === "dark" ? "light" : "dark")}
            className="p-2 rounded-full hover:bg-secondary transition-colors duration-200"
            aria-label="Toggle theme"
          >
            {actualTheme === "dark" ? <Sun size={20} /> : <Moon size={20} />}
          </button>
          
          {/* Profile Button */}
          <button 
            onClick={() => setShowProfileManager(true)}
            className="p-2 rounded-full hover:bg-secondary transition-colors duration-200 relative"
            aria-label="Profile"
          >
            <img 
              src={currentUser.avatar} 
              alt="Profile" 
              className="w-6 h-6 rounded-full object-cover"
            />
            <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-background"></div>
          </button>
          
          {/* Menu Button */}
          <div className="relative">
            <button 
              onClick={() => setShowMenu(!showMenu)}
              className="p-2 rounded-full hover:bg-secondary transition-colors duration-200"
              aria-label="More options"
            >
              <MoreVertical size={20} />
            </button>
            
            {/* Menu Dropdown */}
            {showMenu && (
              <div className="absolute right-0 top-12 bg-background border rounded-lg shadow-lg py-2 w-48 z-20 animate-slide-in-right">
                {menuItems.map((item, index) => (
                  <button
                    key={index}
                    onClick={() => handleMenuItemClick(item.action)}
                    className="flex items-center space-x-3 w-full px-4 py-2 hover:bg-secondary transition-colors text-left"
                  >
                    <item.icon size={16} />
                    <span>{item.label}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Profile Manager Modal */}
      <ProfileManager 
        isOpen={showProfileManager} 
        onClose={() => setShowProfileManager(false)} 
      />
      
      {/* Overlay to close menu */}
      {showMenu && (
        <div 
          className="fixed inset-0 z-10" 
          onClick={() => setShowMenu(false)}
        />
      )}
    </>
  );
};

export default Header;
