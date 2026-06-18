import React, { useState, useEffect, useRef } from "react";
import { Mic, MicOff, Volume2, VolumeX, X, HelpCircle, Sparkles, ChevronRight, Settings } from "lucide-react";
import { toast } from "sonner";
import { Chat, Message } from "@/lib/types";
import { ApiService } from "@/lib/api";

interface VoiceAgentProps {
  activeChat: Chat | null;
  chats: Chat[];
  onSendMessage: (chatId: string, text: string) => void;
  onReadMessages: (chatId: string, limit: number) => Promise<Message[]>;
  onGenerateImage: (prompt: string) => void;
  onOpenScheduler: () => void;
  onOpenTranslator: () => void;
  onClose: () => void;
  className?: string;
}

type AgentState = "idle" | "listening" | "processing" | "speaking";
type AgentPersona = "jarvis" | "samantha" | "quantum";

export const VoiceAgent: React.FC<VoiceAgentProps> = ({
  activeChat,
  chats,
  onSendMessage,
  onReadMessages,
  onGenerateImage,
  onOpenScheduler,
  onOpenTranslator,
  onClose,
  className
}) => {
  const [state, setState] = useState<AgentState>("idle");
  const [transcription, setTranscription] = useState("");
  const [responseLog, setResponseLog] = useState("Hello! I am your Smart Voice Agent. How can I help you?");
  const [showHelp, setShowHelp] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  // Settings
  const [voiceSpeed, setVoiceSpeed] = useState(1.0);
  const [voicePitch, setVoicePitch] = useState(1.0);
  const [persona, setPersona] = useState<AgentPersona>("samantha");
  const [textCommandInput, setTextCommandInput] = useState("");

  const recognitionRef = useRef<any>(null);
  const synthesisRef = useRef<SpeechSynthesis | null>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  // Waveform canvas ref
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationFrameId = useRef<number | null>(null);

  // Initialize Speech Recognition & Synthesis
  useEffect(() => {
    synthesisRef.current = window.speechSynthesis;

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = false;
      rec.interimResults = false;
      rec.lang = "en-US";

      rec.onstart = () => {
        setState("listening");
        setTranscription("Listening...");
        // Start waveform animation
        startWaveformAnimation();
      };

      rec.onresult = (event: any) => {
        const resultText = event.results[0][0].transcript;
        setTranscription(resultText);
        setState("processing");
        processCommand(resultText);
      };

      rec.onerror = (err: any) => {
        console.error("Speech Recognition Error:", err);
        if (err.error !== "no-speech") {
          toast.error(`Voice recognition error: ${err.error}`);
        }
        setState("idle");
      };

      rec.onend = () => {
        stopWaveformAnimation();
        if (state === "listening") {
          setState("idle");
        }
      };

      recognitionRef.current = rec;
    } else {
      console.warn("Speech Recognition API not supported in this browser.");
    }

    return () => {
      stopWaveformAnimation();
      if (recognitionRef.current) recognitionRef.current.abort();
      if (synthesisRef.current) synthesisRef.current.cancel();
    };
  }, [activeChat, chats]);

  // Handle waveform drawing
  const startWaveformAnimation = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let phase = 0;
    const draw = () => {
      if (!canvas) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.strokeStyle = "rgba(168, 85, 247, 0.8)"; // purple-500
      ctx.lineWidth = 3;
      ctx.beginPath();

      const midY = canvas.height / 2;
      const width = canvas.width;
      
      // Draw 3 layers of waves for a cool quantum look
      for (let layer = 0; layer < 3; layer++) {
        const amplitude = (layer === 0 ? 25 : layer === 1 ? 15 : 8) * (state === "listening" ? 1.0 : 0.1);
        const frequency = (layer === 0 ? 0.05 : layer === 1 ? 0.08 : 0.12);
        const speed = (layer === 0 ? 0.15 : layer === 1 ? 0.1 : 0.05);

        ctx.strokeStyle = layer === 0 
          ? "rgba(168, 85, 247, 0.8)" 
          : layer === 1 
            ? "rgba(59, 130, 246, 0.6)" 
            : "rgba(236, 72, 153, 0.4)";

        for (let x = 0; x < width; x++) {
          const y = midY + Math.sin(x * frequency + phase * speed) * amplitude * Math.sin((x / width) * Math.PI);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      phase++;
      animationFrameId.current = requestAnimationFrame(draw);
    };
    draw();
  };

  const stopWaveformAnimation = () => {
    if (animationFrameId.current) {
      cancelAnimationFrame(animationFrameId.current);
      animationFrameId.current = null;
    }
  };

  const toggleListening = () => {
    if (state === "speaking") {
      synthesisRef.current?.cancel();
      setState("idle");
      return;
    }

    if (state === "listening") {
      recognitionRef.current?.stop();
      setState("idle");
    } else {
      // Cancel speech before recording
      synthesisRef.current?.cancel();
      
      if (recognitionRef.current) {
        try {
          recognitionRef.current.start();
        } catch (e) {
          recognitionRef.current.abort();
          setTimeout(() => recognitionRef.current.start(), 300);
        }
      } else {
        toast.error("Voice recognition not supported. Please use the text command bar.");
      }
    }
  };

  // Speak response
  const speakText = (text: string) => {
    if (!synthesisRef.current) return;
    synthesisRef.current.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = voiceSpeed;
    utterance.pitch = voicePitch;

    // Apply voice persona settings
    const voices = synthesisRef.current.getVoices();
    if (voices.length > 0) {
      if (persona === "jarvis") {
        // Deep voice search
        const maleVoice = voices.find(v => v.name.toLowerCase().includes("male") || v.name.toLowerCase().includes("google uk english male") || v.name.toLowerCase().includes("david"));
        if (maleVoice) utterance.voice = maleVoice;
        utterance.pitch = 0.85;
        utterance.rate = 1.1;
      } else if (persona === "samantha") {
        // Warm female voice search
        const femaleVoice = voices.find(v => v.name.toLowerCase().includes("female") || v.name.toLowerCase().includes("zira") || v.name.toLowerCase().includes("google us english"));
        if (femaleVoice) utterance.voice = femaleVoice;
        utterance.pitch = 1.05;
        utterance.rate = 1.0;
      } else {
        // Robotic synthetic voice search
        const synthVoice = voices.find(v => v.name.toLowerCase().includes("robot") || v.name.toLowerCase().includes("microsoft hazel") || v.name.toLowerCase().includes("synthetic"));
        if (synthVoice) utterance.voice = synthVoice;
        utterance.pitch = 1.3;
        utterance.rate = 0.95;
      }
    }

    utterance.onstart = () => {
      setState("speaking");
    };

    utterance.onend = () => {
      setState("idle");
    };

    utterance.onerror = () => {
      setState("idle");
    };

    utteranceRef.current = utterance;
    synthesisRef.current.speak(utterance);
  };

  // Natural Language Command Processor via FastAPI Backend
  const processCommand = async (command: string) => {
    setResponseLog("Processing AI voice command...");
    try {
      const data = await ApiService.sendVoiceCommand(command, activeChat?.id);
      setResponseLog(data.response);
      speakText(data.response);

      // Execute structured NLU actions returned by the FastAPI server
      if (data.action === "send_message" && data.payload) {
        onSendMessage(data.payload.chat_id, data.payload.text);
      } else if (data.action === "generate_image" && data.payload) {
        onGenerateImage(data.payload.prompt);
      } else if (data.action === "schedule_meeting") {
        onOpenScheduler();
      } else if (data.action === "translate") {
        onOpenTranslator();
      }
    } catch (err) {
      console.error(err);
      const errText = "Sorry, I ran into an error connecting to the backend voice brain.";
      setResponseLog(errText);
      speakText(errText);
    }
  };

  const handleTextCommandSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!textCommandInput.trim()) return;
    
    const cmd = textCommandInput;
    setTextCommandInput("");
    setTranscription(cmd);
    setState("processing");
    processCommand(cmd);
  };

  const commandShortcuts = [
    { text: "Read last 5 messages", icon: "📖" },
    { text: "Send message to Priya: Done", icon: "💬" },
    { text: "Check new messages", icon: "🔔" },
    { text: "Generate image of cosmic space", icon: "🎨" },
    { text: "Schedule a meeting", icon: "📅" }
  ];

  return (
    <div className={`${className} bg-background/90 border border-border/50 backdrop-blur-xl rounded-3xl p-6 shadow-2xl animate-scale-in max-w-md w-full relative z-50`}>
      {/* Close button */}
      <button
        onClick={onClose}
        className="absolute top-4 right-4 p-1.5 hover:bg-secondary rounded-full transition-colors"
        aria-label="Close Voice Agent"
      >
        <X size={16} />
      </button>

      {/* Header */}
      <div className="flex items-center space-x-3 mb-6">
        <div className="p-2.5 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-500 text-white animate-pulse">
          <Mic size={20} />
        </div>
        <div>
          <h3 className="text-lg font-semibold flex items-center gap-1.5">
            Voice Agent
            <Sparkles size={14} className="text-purple-500" />
          </h3>
          <p className="text-xs text-muted-foreground">Quantum Voice Assistant</p>
        </div>
      </div>

      {/* Audio Waveform Canvas */}
      <div className="h-24 bg-card/40 rounded-2xl border border-border/30 overflow-hidden flex items-center justify-center relative mb-4">
        <canvas ref={canvasRef} width={380} height={96} className="w-full h-full" />
        
        {/* Status Indicator */}
        <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 px-2.5 py-0.5 rounded-full bg-background/80 border border-border/50 text-[10px] uppercase font-semibold tracking-wider text-muted-foreground flex items-center gap-1">
          <span className={`w-1.5 h-1.5 rounded-full ${
            state === "listening" ? "bg-red-500 animate-pulse" :
            state === "processing" ? "bg-yellow-500 animate-spin" :
            state === "speaking" ? "bg-green-500 animate-pulse" : "bg-muted-foreground"
          }`} />
          {state}
        </div>
      </div>

      {/* Logs Area */}
      <div className="space-y-3 mb-4">
        <div className="p-3 bg-secondary/30 rounded-xl border border-border/20 text-xs">
          <p className="font-semibold text-purple-400 mb-0.5">Spoken Command:</p>
          <p className="text-muted-foreground italic truncate">
            {transcription || "Say something..."}
          </p>
        </div>
        
        <div className="p-3 bg-secondary/50 rounded-xl border border-border/40 text-xs h-28 overflow-y-auto font-sans leading-relaxed">
          <p className="font-semibold text-blue-400 mb-1">Agent Response:</p>
          <p className="text-foreground whitespace-pre-wrap">{responseLog}</p>
        </div>
      </div>

      {/* Text Command Input Bar (Fallback) */}
      <form onSubmit={handleTextCommandSubmit} className="flex gap-2 mb-4">
        <input
          type="text"
          value={textCommandInput}
          onChange={(e) => setTextCommandInput(e.target.value)}
          placeholder="Dictate or type command..."
          className="flex-1 px-3 py-2 text-xs bg-card border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/20"
        />
        <button
          type="submit"
          className="px-3 py-2 bg-secondary hover:bg-secondary/80 rounded-xl text-xs flex items-center transition-colors"
        >
          <ChevronRight size={14} />
        </button>
      </form>

      {/* Controls Area */}
      <div className="flex justify-between items-center gap-4 mb-4">
        <button
          onClick={toggleListening}
          className={`flex-1 py-3 px-4 rounded-2xl flex items-center justify-center space-x-2 text-white font-medium shadow-md transition-all active:scale-95 ${
            state === "speaking"
              ? "bg-red-500 hover:bg-red-600 shadow-red-500/10"
              : state === "listening"
                ? "bg-purple-600 animate-pulse shadow-purple-600/20"
                : "bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 shadow-purple-500/10"
          }`}
        >
          {state === "speaking" ? (
            <>
              <VolumeX size={18} />
              <span>Stop Speech</span>
            </>
          ) : state === "listening" ? (
            <>
              <MicOff size={18} />
              <span>Listening...</span>
            </>
          ) : (
            <>
              <Mic size={18} />
              <span>Activate Mic</span>
            </>
          )}
        </button>

        {/* Buttons for help and settings */}
        <div className="flex gap-2">
          <button
            onClick={() => { setShowSettings(!showSettings); setShowHelp(false); }}
            className={`p-3 rounded-2xl border transition-colors ${showSettings ? "bg-primary text-primary-foreground" : "bg-card hover:bg-secondary"}`}
            title="Settings"
          >
            <Settings size={18} />
          </button>
          <button
            onClick={() => { setShowHelp(!showHelp); setShowSettings(false); }}
            className={`p-3 rounded-2xl border transition-colors ${showHelp ? "bg-primary text-primary-foreground" : "bg-card hover:bg-secondary"}`}
            title="Help Commands"
          >
            <HelpCircle size={18} />
          </button>
        </div>
      </div>

      {/* Expanded Help Panel */}
      {showHelp && (
        <div className="mt-4 p-4 border bg-card/60 rounded-2xl animate-slide-up space-y-2">
          <h4 className="text-xs font-semibold text-purple-400">Try Spoken Commands:</h4>
          <div className="grid grid-cols-1 gap-1.5 max-h-36 overflow-y-auto">
            {commandShortcuts.map((c, i) => (
              <button
                key={i}
                onClick={() => {
                  setTranscription(c.text);
                  setState("processing");
                  processCommand(c.text);
                  setShowHelp(false);
                }}
                className="text-left p-2 bg-secondary/30 hover:bg-secondary/60 rounded-lg text-[11px] transition-colors flex items-center gap-2 group"
              >
                <span>{c.icon}</span>
                <span className="flex-1 text-muted-foreground group-hover:text-foreground">{c.text}</span>
                <ChevronRight size={10} className="opacity-0 group-hover:opacity-100" />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Expanded Settings Panel */}
      {showSettings && (
        <div className="mt-4 p-4 border bg-card/60 rounded-2xl animate-slide-up space-y-3 text-xs">
          <h4 className="font-semibold text-purple-400">Voice Coordinates:</h4>
          
          <div className="space-y-1">
            <div className="flex justify-between text-[10px]">
              <span>Speech Speed ({voiceSpeed.toFixed(1)}x)</span>
            </div>
            <input
              type="range"
              min="0.5"
              max="2.0"
              step="0.1"
              value={voiceSpeed}
              onChange={(e) => setVoiceSpeed(parseFloat(e.target.value))}
              className="w-full h-1.5 bg-secondary rounded-lg appearance-none cursor-pointer accent-purple-500"
            />
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-[10px]">
              <span>Vocal Pitch ({voicePitch.toFixed(1)})</span>
            </div>
            <input
              type="range"
              min="0.5"
              max="1.5"
              step="0.1"
              value={voicePitch}
              onChange={(e) => setVoicePitch(parseFloat(e.target.value))}
              className="w-full h-1.5 bg-secondary rounded-lg appearance-none cursor-pointer accent-purple-500"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] block mb-1">Agent Character Persona:</label>
            <div className="grid grid-cols-3 gap-1.5">
              {(["samantha", "jarvis", "quantum"] as AgentPersona[]).map((p) => (
                <button
                  key={p}
                  onClick={() => setPersona(p)}
                  className={`py-1 rounded-md text-[10px] border capitalize font-semibold transition-colors ${
                    persona === p 
                      ? "bg-purple-500 border-purple-500 text-white" 
                      : "bg-secondary/40 hover:bg-secondary"
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
