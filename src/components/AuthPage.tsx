import React, { useState } from "react";
import { ApiService } from "@/lib/api";
import { toast } from "sonner";
import { Lock, Mail, User, Sparkles, ArrowRight } from "lucide-react";

interface AuthPageProps {
  onAuthSuccess: () => void;
}

const AuthPage: React.FC<AuthPageProps> = ({ onAuthSuccess }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim() || (!isLogin && !username.trim())) {
      toast.error("Please fill in all fields.");
      return;
    }

    setLoading(true);
    try {
      if (isLogin) {
        // Login supports email or username
        await ApiService.login(email.trim(), password);
        toast.success("Welcome back! Loading secure quantum vault...");
        onAuthSuccess();
      } else {
        await ApiService.register(username.trim(), email.trim(), password);
        toast.success("Account created successfully! Please sign in.");
        setIsLogin(true);
        // Pre-fill email/username input
        setEmail(username.trim());
        setPassword("");
      }
    } catch (err: any) {
      toast.error(err.message || "Authentication failed. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-[#0b141a] text-[#e9edef] font-sans relative overflow-hidden">
      {/* Background doodles / subtle ambient lights */}
      <div className="absolute top-[-20%] left-[-20%] w-[60%] h-[60%] rounded-full bg-[#00a884]/5 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-20%] w-[60%] h-[60%] rounded-full bg-purple-500/5 blur-[120px] pointer-events-none" />

      {/* Main Card */}
      <div className="w-full max-w-md p-8 bg-[#111b21] border border-[#222d34] rounded-3xl shadow-2xl relative z-10 mx-4 animate-scale-in">
        
        {/* Header Branding */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-[#00a884] text-[#111b21] rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg shadow-[#00a884]/20 animate-pulse">
            <span className="text-3xl">💬</span>
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-[#e9edef] flex items-center justify-center gap-1.5">
            Smart Chat
            <Sparkles size={16} className="text-purple-400" />
          </h2>
          <p className="text-sm text-[#8696a0] mt-1">
            {isLogin ? "Sign in to access your secure conversations" : "Create a new profile and chat online"}
          </p>
        </div>

        {/* Input Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          {!isLogin && (
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#8696a0] uppercase tracking-wider block">Username</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-3 flex items-center text-[#8696a0]">
                  <User size={18} />
                </span>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Choose username (e.g. priya)"
                  className="w-full pl-10 pr-4 py-3 bg-[#202c33] border border-[#222d34] rounded-xl text-sm focus:outline-none focus:border-[#00a884] focus:ring-1 focus:ring-[#00a884]/40 text-[#e9edef] placeholder-[#8696a0]/60 transition-colors"
                  required
                />
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#8696a0] uppercase tracking-wider block">
              {isLogin ? "Email or Username" : "Email Address"}
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-3 flex items-center text-[#8696a0]">
                <Mail size={18} />
              </span>
              <input
                type={isLogin ? "text" : "email"}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={isLogin ? "Enter email or username..." : "name@example.com"}
                className="w-full pl-10 pr-4 py-3 bg-[#202c33] border border-[#222d34] rounded-xl text-sm focus:outline-none focus:border-[#00a884] focus:ring-1 focus:ring-[#00a884]/40 text-[#e9edef] placeholder-[#8696a0]/60 transition-colors"
                required
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#8696a0] uppercase tracking-wider block">Password</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-3 flex items-center text-[#8696a0]">
                <Lock size={18} />
              </span>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-4 py-3 bg-[#202c33] border border-[#222d34] rounded-xl text-sm focus:outline-none focus:border-[#00a884] focus:ring-1 focus:ring-[#00a884]/40 text-[#e9edef] placeholder-[#8696a0]/60 transition-colors"
                required
              />
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full mt-2 py-3.5 bg-[#00a884] text-[#111b21] hover:bg-[#00c69c] active:scale-[0.98] disabled:opacity-50 disabled:active:scale-100 rounded-xl font-semibold text-sm flex items-center justify-center gap-1.5 transition-all shadow-lg shadow-[#00a884]/10"
          >
            {loading ? (
              <span className="w-5 h-5 border-2 border-[#111b21] border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <span>{isLogin ? "Sign In" : "Create Account"}</span>
                <ArrowRight size={16} />
              </>
            )}
          </button>
        </form>

        {/* Toggle Footer */}
        <div className="text-center mt-6 pt-5 border-t border-[#222d34]">
          <button
            onClick={() => {
              setIsLogin(!isLogin);
              setEmail("");
              setUsername("");
              setPassword("");
            }}
            className="text-xs text-[#00a884] hover:underline font-semibold"
          >
            {isLogin ? "Don't have an account? Sign Up" : "Already have an account? Log In"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AuthPage;
