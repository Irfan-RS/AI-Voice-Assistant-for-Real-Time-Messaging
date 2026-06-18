
import React from 'react';
import { cn } from '@/lib/utils';
import { 
  Search, 
  Camera, 
  Trash2, 
  Shield, 
  FileText,
  Settings,
  Sparkles,
  Clock,
  Zap,
  Brain,
  X,
  Calendar,
  Languages
} from 'lucide-react';

interface AdvancedFeaturePanelProps {
  isOpen: boolean;
  onClose: () => void;
  onFeatureSelect: (featureId: string) => void;
  className?: string;
}

const AdvancedFeaturePanel: React.FC<AdvancedFeaturePanelProps> = ({
  isOpen,
  onClose,
  onFeatureSelect,
  className,
}) => {
  const features = [
    {
      id: "search",
      icon: <Search className="w-5 h-5" />,
      title: "Time-Travel Search",
      description: "Search by date, time, or keywords",
      color: "from-blue-500 to-cyan-500"
    },
    {
      id: "camera",
      icon: <Camera className="w-5 h-5" />,
      title: "AI Image Generator",
      description: "Create images from text prompts",
      color: "from-purple-500 to-pink-500"
    },
    {
      id: "media",
      icon: <FileText className="w-5 h-5" />,
      title: "Media Manager",
      description: "View and delete shared media",
      color: "from-green-500 to-emerald-500"
    },
    {
      id: "antighost",
      icon: <Shield className="w-5 h-5" />,
      title: "Anti-Ghost Mode",
      description: "Prevent ghosting behaviors",
      color: "from-indigo-500 to-purple-500"
    },
    {
      id: "translator",
      icon: <Languages className="w-5 h-5" />,
      title: "Smart Translator",
      description: "Break language barriers instantly",
      color: "from-blue-500 to-purple-500"
    },
    {
      id: "quantum",
      icon: <Zap className="w-5 h-5" />,
      title: "Quantum Mode",
      description: "Messages exist until observed",
      color: "from-yellow-500 to-amber-500"
    },
    {
      id: "ai-assist",
      icon: <Brain className="w-5 h-5" />,
      title: "AI Assistant",
      description: "Smart conversation helper",
      color: "from-teal-500 to-cyan-500"
    },
    {
      id: "meeting",
      icon: <Calendar className="w-5 h-5" />,
      title: "OptiMeet Scheduler",
      description: "Schedule meetings with instant links",
      color: "from-violet-500 to-purple-500"
    }
  ];

  if (!isOpen) return null;

  return (
    <div className={cn(
      "absolute bottom-16 left-0 right-0 mx-4 p-6 bg-background/95 backdrop-blur-xl border border-border/50 rounded-3xl shadow-2xl animate-slide-up z-50",
      className
    )}>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-primary" />
            Quantum Features
          </h3>
          <p className="text-sm text-muted-foreground">Enhanced chat capabilities</p>
        </div>
        <button
          onClick={onClose}
          className="p-2 hover:bg-secondary rounded-full transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Features Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 max-h-80 overflow-y-auto">
        {features.map((feature) => (
          <button
            key={feature.id}
            onClick={() => {
              onFeatureSelect(feature.id);
              onClose();
            }}
            className="group relative overflow-hidden p-4 bg-card hover:bg-card/80 border border-border/50 rounded-2xl transition-all duration-300 hover:scale-105 hover:shadow-lg text-left"
          >
            {/* Background gradient */}
            <div className={cn(
              "absolute inset-0 bg-gradient-to-br opacity-5 group-hover:opacity-20 transition-opacity",
              feature.color
            )} />
            
            {/* Content */}
            <div className="relative z-10">
              <div className={cn(
                "inline-flex p-2 rounded-xl bg-gradient-to-br text-white mb-3",
                feature.color
              )}>
                {feature.icon}
              </div>
              
              <h4 className="font-medium text-sm mb-1 group-hover:text-primary transition-colors">
                {feature.title}
              </h4>
              
              <p className="text-xs text-muted-foreground leading-tight">
                {feature.description}
              </p>
            </div>

            {/* Hover effect */}
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 translate-x-[-100%] group-hover:translate-x-[100%] transform" />
          </button>
        ))}
      </div>

      {/* Footer */}
      <div className="mt-6 pt-4 border-t border-border/50 flex items-center justify-center">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Clock className="w-3 h-3" />
          <span>Features exist in superposition until activated</span>
        </div>
      </div>
    </div>
  );
};

export default AdvancedFeaturePanel;
