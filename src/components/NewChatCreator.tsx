import React, { useState, useEffect } from 'react';
import { X, Plus, Users, User, Search, Check } from 'lucide-react';
import { toast } from 'sonner';
import { Chat, User as UserType } from '@/lib/types';
import { ApiService, getStoredUser } from '@/lib/api';

interface NewChatCreatorProps {
  onChatCreated: (chat: Chat) => void;
  onClose: () => void;
}

const NewChatCreator: React.FC<NewChatCreatorProps> = ({ onChatCreated, onClose }) => {
  const [chatType, setChatType] = useState<'individual' | 'group'>('individual');
  const [chatName, setChatName] = useState('');
  const [selectedUsers, setSelectedUsers] = useState<UserType[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<UserType[]>([]);
  const [loadingSearch, setLoadingSearch] = useState(false);
  const [step, setStep] = useState<'type' | 'users' | 'name'>('type');

  const me = getStoredUser();

  // Search online users dynamically
  useEffect(() => {
    if (step !== 'users') return;
    
    const delayDebounce = setTimeout(async () => {
      setLoadingSearch(true);
      try {
        const data = await ApiService.searchUsers(searchQuery);
        // Map backend schema (schemas.UserOut) to frontend UserType
        const mapped: UserType[] = data.map((u: any) => ({
          id: u.id,
          name: u.username,
          avatar: u.avatar || `https://api.dicebear.com/7.x/adventurer/svg?seed=${u.username}`,
          status: u.status,
          lastSeen: u.last_seen,
          about: u.about
        }));
        setSearchResults(mapped);
      } catch (err) {
        console.error(err);
      } finally {
        setLoadingSearch(false);
      }
    }, 300);

    return () => clearTimeout(delayDebounce);
  }, [searchQuery, step]);

  const handleUserToggle = (user: UserType) => {
    setSelectedUsers(prev => {
      const isSelected = prev.some(u => u.id === user.id);
      if (isSelected) {
        return prev.filter(u => u.id !== user.id);
      } else {
        if (chatType === 'individual') {
          // One-on-one only has 1 selected user
          return [user];
        }
        return [...prev, user];
      }
    });
  };

  const handleCreateChat = async () => {
    if (selectedUsers.length === 0) {
      toast.error("Please select a user");
      return;
    }

    if (chatType === 'group' && !chatName.trim()) {
      toast.error("Please enter a group name");
      return;
    }

    try {
      const chatPayload = {
        id: `chat-${Date.now()}`,
        name: chatType === 'group' ? chatName.trim() : selectedUsers[0].name,
        avatar: chatType === 'group' 
          ? `https://api.dicebear.com/7.x/identicon/svg?seed=${chatName}` 
          : selectedUsers[0].avatar,
        isGroup: chatType === 'group',
        participant_ids: selectedUsers.map(u => u.id)
      };

      const newChat = await ApiService.createChat(chatPayload);
      toast.success(`${chatType === 'group' ? 'Group' : 'Chat'} created successfully!`);
      onChatCreated(newChat);
      onClose();
    } catch (e: any) {
      toast.error(e.message || "Failed to create chat");
    }
  };

  const renderStepContent = () => {
    switch (step) {
      case 'type':
        return (
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-[#8696a0] uppercase tracking-wider">Choose Chat Type</h3>
            
            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={() => {
                  setChatType('individual');
                  setStep('users');
                }}
                className="p-5 bg-[#202c33] border border-[#2d3f4b] rounded-2xl hover:bg-[#2a3942] transition-colors flex flex-col items-center gap-3 active:scale-95"
              >
                <User className="w-8 h-8 text-[#00a884]" />
                <div className="text-center">
                  <p className="font-semibold text-sm text-[#e9edef]">Direct Chat</p>
                  <p className="text-[10px] text-[#8696a0] mt-1">One-on-one message</p>
                </div>
              </button>
              
              <button
                onClick={() => {
                  setChatType('group');
                  setStep('users');
                }}
                className="p-5 bg-[#202c33] border border-[#2d3f4b] rounded-2xl hover:bg-[#2a3942] transition-colors flex flex-col items-center gap-3 active:scale-95"
              >
                <Users className="w-8 h-8 text-[#00a884]" />
                <div className="text-center">
                  <p className="font-semibold text-sm text-[#e9edef]">Group Chat</p>
                  <p className="text-[10px] text-[#8696a0] mt-1">Multiple participants</p>
                </div>
              </button>
            </div>
          </div>
        );

      case 'users':
        return (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-[#8696a0] uppercase tracking-wider">
                Select {chatType === 'group' ? 'Participants' : 'Contact'}
              </h3>
              <span className="text-xs text-[#00a884] font-bold">
                {selectedUsers.length} selected
              </span>
            </div>

            {/* Search Input */}
            <div className="relative flex items-center bg-[#202c33] rounded-xl px-3 py-1.5">
              <Search className="w-4 h-4 text-[#8696a0] mr-2" />
              <input
                type="text"
                placeholder="Search online by email or username..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-transparent focus:outline-none text-sm text-[#e9edef] placeholder-[#8696a0]"
              />
            </div>

            {/* Results List */}
            <div className="max-h-60 overflow-y-auto space-y-2 pr-1">
              {loadingSearch ? (
                <div className="p-4 text-center text-xs text-[#8696a0]">Searching online registry...</div>
              ) : searchResults.length === 0 ? (
                <div className="p-4 text-center text-xs text-[#8696a0]">
                  {searchQuery ? "No users found" : "Type above to search online registry..."}
                </div>
              ) : (
                searchResults.map((user) => {
                  const isSelected = selectedUsers.some(u => u.id === user.id);
                  return (
                    <div
                      key={user.id}
                      onClick={() => handleUserToggle(user)}
                      className={`flex items-center p-3 rounded-xl cursor-pointer border transition-all ${
                        isSelected 
                          ? 'bg-[#00a884]/10 border-[#00a884]/30' 
                          : 'bg-[#202c33] hover:bg-[#2a3942] border-[#2d3f4b]'
                      }`}
                    >
                      <img
                        src={user.avatar}
                        alt={user.name}
                        className="w-9 h-9 rounded-full object-cover mr-3 border border-[#222d34]"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-sm text-[#e9edef] truncate">{user.name}</p>
                        <p className="text-xs text-[#8696a0] truncate">{user.about}</p>
                      </div>
                      {isSelected && (
                        <div className="w-5 h-5 bg-[#00a884] text-[#111b21] rounded-full flex items-center justify-center">
                          <Check size={12} strokeWidth={3} />
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>

            <div className="flex gap-2.5 pt-2">
              <button
                onClick={() => setStep('type')}
                className="px-4 py-2 border border-[#2d3f4b] rounded-xl hover:bg-[#202c33] text-sm text-[#8696a0] hover:text-[#e9edef] transition-colors"
              >
                Back
              </button>
              
              <button
                onClick={() => {
                  if (chatType === 'group') {
                    setStep('name');
                  } else {
                    handleCreateChat();
                  }
                }}
                disabled={selectedUsers.length === 0}
                className="flex-1 px-4 py-2 bg-[#00a884] text-[#111b21] rounded-xl hover:bg-[#00c69c] text-sm font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {chatType === 'group' ? 'Continue' : 'Create Chat'}
              </button>
            </div>
          </div>
        );

      case 'name':
        return (
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-[#8696a0] uppercase tracking-wider">Group Details</h3>
            
            <div className="space-y-1.5">
              <label className="text-xs text-[#8696a0] font-semibold uppercase">Group Name</label>
              <input
                type="text"
                placeholder="Enter group subject..."
                value={chatName}
                onChange={(e) => setChatName(e.target.value)}
                className="w-full px-3 py-2.5 bg-[#202c33] border border-[#2d3f4b] rounded-xl text-sm focus:outline-none focus:border-[#00a884] text-[#e9edef] placeholder-[#8696a0]"
                onKeyDown={(e) => e.key === 'Enter' && handleCreateChat()}
                autoFocus
              />
            </div>

            {/* Selected users preview */}
            <div className="space-y-2">
              <label className="text-xs text-[#8696a0] font-semibold uppercase">Participants ({selectedUsers.length + 1})</label>
              <div className="flex flex-wrap gap-2 max-h-36 overflow-y-auto pr-1">
                <div className="flex items-center gap-1.5 px-3 py-1 bg-[#202c33] border border-[#2d3f4b] rounded-full text-xs">
                  <img
                    src={me.avatar || `https://api.dicebear.com/7.x/adventurer/svg?seed=${me.username}`}
                    alt="You"
                    className="w-4 h-4 rounded-full object-cover"
                  />
                  <span>You (Admin)</span>
                </div>
                
                {selectedUsers.map((user) => (
                  <div key={user.id} className="flex items-center gap-1.5 px-3 py-1 bg-[#202c33] border border-[#2d3f4b] rounded-full text-xs">
                    <img
                      src={user.avatar}
                      alt={user.name}
                      className="w-4 h-4 rounded-full object-cover"
                    />
                    <span>{user.name}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex gap-2.5 pt-2">
              <button
                onClick={() => setStep('users')}
                className="px-4 py-2 border border-[#2d3f4b] rounded-xl hover:bg-[#202c33] text-sm text-[#8696a0] hover:text-[#e9edef] transition-colors"
              >
                Back
              </button>
              
              <button
                onClick={handleCreateChat}
                disabled={!chatName.trim()}
                className="flex-1 px-4 py-2 bg-[#00a884] text-[#111b21] rounded-xl hover:bg-[#00c69c] text-sm font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Create Group
              </button>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-[#111b21] border border-[#222d34] text-[#e9edef] rounded-3xl w-full max-w-md shadow-2xl animate-scale-in">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-[#222d34]">
          <h2 className="text-md font-bold">New Conversation</h2>
          <button
            onClick={onClose}
            className="p-1.5 hover:bg-[#202c33] rounded-full text-[#8696a0] hover:text-[#e9edef] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {renderStepContent()}
        </div>
      </div>
    </div>
  );
};

export default NewChatCreator;