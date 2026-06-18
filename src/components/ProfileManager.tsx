import React, { useState } from "react";
import { X, Camera, Edit3, Check, Upload, Trash2, Mail } from "lucide-react";
import { getStoredUser } from "@/lib/api";
import { toast } from "sonner";

interface ProfileManagerProps {
  isOpen: boolean;
  onClose: () => void;
}

const ProfileManager: React.FC<ProfileManagerProps> = ({ isOpen, onClose }) => {
  const me = getStoredUser() || { username: "You", email: "guest@smartchat.com", avatar: "", about: "Hey there! I am using Smart Chat." };
  
  const [username, setUsername] = useState(me.username);
  const [about, setAbout] = useState(me.about || "Hey there! I am using Smart Chat.");
  const [avatar, setAvatar] = useState(me.avatar || `https://api.dicebear.com/7.x/adventurer/svg?seed=${me.username}`);
  
  const [isEditingUsername, setIsEditingUsername] = useState(false);
  const [isEditingAbout, setIsEditingAbout] = useState(false);
  const [tempUsername, setTempUsername] = useState(username);
  const [tempAbout, setTempAbout] = useState(about);
  const [showPhotoOptions, setShowPhotoOptions] = useState(false);

  const updateStoredUser = (updatedFields: dict) => {
    const freshUser = { ...me, ...updatedFields };
    localStorage.setItem("smart_chat_user", JSON.stringify(freshUser));
    // Trigger update in sidebar
    window.dispatchEvent(new Event("auth-change"));
  };

  const handleSaveUsername = () => {
    if (!tempUsername.trim()) {
      toast.error("Username cannot be empty");
      return;
    }
    setUsername(tempUsername.trim());
    setIsEditingUsername(false);
    updateStoredUser({ username: tempUsername.trim() });
    toast.success("Username updated successfully");
  };

  const handleSaveAbout = () => {
    setAbout(tempAbout.trim());
    setIsEditingAbout(false);
    updateStoredUser({ about: tempAbout.trim() });
    toast.success("Status updated");
  };

  const handlePhotoUpload = () => {
    // Generate a new cute dicebear avatar seed
    const seed = Math.random().toString(36).substring(7);
    const newAvatar = `https://api.dicebear.com/7.x/adventurer/svg?seed=${seed}`;
    setAvatar(newAvatar);
    updateStoredUser({ avatar: newAvatar });
    setShowPhotoOptions(false);
    toast.success("Profile avatar updated");
  };

  const handleRemovePhoto = () => {
    const defaultAvatar = `https://api.dicebear.com/7.x/adventurer/svg?seed=${username}`;
    setAvatar(defaultAvatar);
    updateStoredUser({ avatar: defaultAvatar });
    setShowPhotoOptions(false);
    toast.success("Profile photo reset");
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
      <div className="bg-[#111b21] text-[#e9edef] border border-[#222d34] rounded-3xl w-full max-w-md h-[80vh] flex flex-col animate-scale-in">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-[#222d34]">
          <h2 className="text-lg font-bold">Profile Details</h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-[#202c33] text-[#8696a0] hover:text-[#e9edef] transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Profile Photo Section */}
          <div className="flex flex-col items-center space-y-4">
            <div className="relative">
              <img
                src={avatar}
                alt={username}
                className="w-28 h-28 rounded-full object-cover border-4 border-[#00a884]/20 shadow-md"
              />
              <button
                onClick={() => setShowPhotoOptions(!showPhotoOptions)}
                className="absolute bottom-0 right-0 p-2 bg-[#00a884] text-[#111b21] rounded-full hover:bg-[#00c69c] transition-colors"
                title="Change Avatar"
              >
                <Camera size={16} />
              </button>
            </div>

            {/* Photo Options */}
            {showPhotoOptions && (
              <div className="bg-[#202c33] border border-[#2d3f4b] rounded-xl p-2 space-y-1 animate-fade-in text-xs w-48 text-center">
                <button
                  onClick={handlePhotoUpload}
                  className="flex items-center space-x-3 w-full p-2.5 rounded-lg hover:bg-[#182229] transition-colors"
                >
                  <Upload size={14} className="text-[#00a884]" />
                  <span>Generate New Avatar</span>
                </button>
                <button
                  onClick={handleRemovePhoto}
                  className="flex items-center space-x-3 w-full p-2.5 rounded-lg hover:bg-[#182229] transition-colors text-red-400"
                >
                  <Trash2 size={14} />
                  <span>Reset Avatar</span>
                </button>
              </div>
            )}
          </div>

          {/* Username Section */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-[#8696a0] uppercase tracking-wider block">Username</label>
            <div className="flex items-center space-x-2">
              {isEditingUsername ? (
                <>
                  <input
                    type="text"
                    value={tempUsername}
                    onChange={(e) => setTempUsername(e.target.value)}
                    className="flex-1 p-2.5 border border-[#222d34] rounded-xl bg-[#202c33] text-sm text-[#e9edef] focus:outline-none focus:border-[#00a884]"
                    autoFocus
                  />
                  <button
                    onClick={handleSaveUsername}
                    className="p-2.5 text-[#00a884] hover:bg-[#202c33] rounded-xl transition-colors"
                  >
                    <Check size={18} />
                  </button>
                </>
              ) : (
                <>
                  <div className="flex-1 p-3 border border-transparent rounded-xl bg-[#202c33] text-sm font-semibold">
                    {username}
                  </div>
                  <button
                    onClick={() => { setTempUsername(username); setIsEditingUsername(true); }}
                    className="p-3 text-[#8696a0] hover:text-[#e9edef] hover:bg-[#202c33] rounded-xl transition-colors"
                  >
                    <Edit3 size={16} />
                  </button>
                </>
              )}
            </div>
          </div>

          {/* About Section */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-[#8696a0] uppercase tracking-wider block">About / Status</label>
            <div className="flex items-start space-x-2">
              {isEditingAbout ? (
                <>
                  <textarea
                    value={tempAbout}
                    onChange={(e) => setTempAbout(e.target.value)}
                    className="flex-1 p-2.5 border border-[#222d34] rounded-xl bg-[#202c33] text-sm text-[#e9edef] focus:outline-none focus:border-[#00a884] min-h-[70px] resize-none"
                    placeholder="Add status..."
                    autoFocus
                  />
                  <button
                    onClick={handleSaveAbout}
                    className="p-2.5 text-[#00a884] hover:bg-[#202c33] rounded-xl transition-colors mt-2"
                  >
                    <Check size={18} />
                  </button>
                </>
              ) : (
                <>
                  <div className="flex-1 p-3 border border-transparent rounded-xl bg-[#202c33] text-sm min-h-[70px] whitespace-pre-wrap">
                    {about}
                  </div>
                  <button
                    onClick={() => { setTempAbout(about); setIsEditingAbout(true); }}
                    className="p-3 text-[#8696a0] hover:text-[#e9edef] hover:bg-[#202c33] rounded-xl transition-colors"
                  >
                    <Edit3 size={16} />
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Security Info */}
          <div className="space-y-4 pt-4 border-t border-[#222d34]">
            <div className="space-y-2">
              <label className="text-xs font-semibold text-[#8696a0] uppercase tracking-wider block">Email Address</label>
              <div className="flex items-center space-x-2.5 p-3 rounded-xl bg-[#202c33] text-sm text-[#8696a0]">
                <Mail size={16} className="text-[#8696a0]" />
                <span className="truncate">{me.email}</span>
              </div>
            </div>
            
            <div className="space-y-2">
              <label className="text-xs font-semibold text-[#8696a0] uppercase tracking-wider block">Security ID</label>
              <div className="p-3 rounded-xl bg-[#202c33] text-[10px] font-mono text-[#8696a0] select-all break-all">
                {me.id}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileManager;
