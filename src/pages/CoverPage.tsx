import React from 'react';
import { MessageSquare, Sparkles, Search, Calendar, Camera, Shield, Zap, Brain, Clock, Bot } from 'lucide-react';

interface CoverPageProps {
  onEnterApp: () => void;
}

const CoverPage: React.FC<CoverPageProps> = ({ onEnterApp }) => {
  const features = [
    { icon: <MessageSquare className="w-5 h-5" />, text: "E2EE Messaging" },
    { icon: <Search className="w-5 h-5" />, text: "Time-Travel Search" },
    { icon: <Camera className="w-5 h-5" />, text: "AI Image Generation" },
    { icon: <Calendar className="w-5 h-5" />, text: "Event Scheduling" },
    { icon: <Shield className="w-5 h-5" />, text: "Ghost Protection" },
    { icon: <Brain className="w-5 h-5" />, text: "Smart Conversations" },
  ];

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-background via-background to-primary/10 flex items-center justify-center p-4 overflow-hidden relative">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-secondary/20 rounded-full blur-3xl animate-pulse delay-1000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-accent/10 rounded-full blur-3xl animate-pulse delay-500"></div>
      </div>
      
      <div className="relative z-10 max-w-4xl mx-auto text-center">
        {/* Logo and Title */}
        <div className="mb-8 animate-fade-in">
          <div className="inline-flex items-center justify-center w-24 h-24 mb-6 bg-gradient-to-br from-primary to-primary/60 rounded-3xl shadow-2xl">
            <div className="relative">
              <MessageSquare className="w-12 h-12 text-primary-foreground" />
              <Sparkles className="w-6 h-6 text-primary-foreground absolute -top-2 -right-2 animate-spin" />
            </div>
          </div>
          
          <h1 className="text-6xl md:text-7xl font-bold bg-gradient-to-r from-primary via-primary/80 to-accent bg-clip-text text-transparent mb-4">
            Smart Chat
          </h1>
          
          <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            Next-Generation Ephemeral E2E Chat with AI Assistant.
            <br />
            <span className="text-primary font-medium">Experience secure futuristic communication.</span>
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-12 animate-fade-in delay-300">
          {features.map((feature, index) => (
            <div
              key={index}
              className="group relative overflow-hidden bg-card/50 backdrop-blur-sm border border-border/50 rounded-2xl p-6 hover:bg-card/80 transition-all duration-300 hover:scale-105 hover:shadow-lg"
            >
              <div className="flex flex-col items-center space-y-3">
                <div className="p-3 bg-primary/10 rounded-full text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                  {feature.icon}
                </div>
                <span className="text-sm font-medium text-center">{feature.text}</span>
              </div>
              
              {/* Hover effect */}
              <div className="absolute inset-0 bg-gradient-to-r from-primary/20 to-accent/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-2xl"></div>
            </div>
          ))}
        </div>

        {/* Call to Action */}
        <div className="animate-fade-in delay-500">
          <button
            onClick={onEnterApp}
            className="group relative inline-flex items-center justify-center px-12 py-4 text-lg font-semibold text-primary-foreground bg-gradient-to-r from-primary to-primary/80 rounded-2xl shadow-2xl hover:shadow-primary/25 transition-all duration-300 hover:scale-105 active:scale-95"
          >
            <span className="relative z-10 flex items-center space-x-3">
              <span>Enter Smart Chat</span>
              <Zap className="w-5 h-5 group-hover:animate-bounce" />
            </span>
            
            {/* Button glow effect */}
            <div className="absolute inset-0 bg-gradient-to-r from-primary to-accent opacity-0 group-hover:opacity-50 rounded-2xl blur transition-opacity duration-300"></div>
          </button>
          
          <p className="mt-4 text-sm text-muted-foreground">
            <Bot className="w-4 h-4 inline mr-1" />
            Powered by advanced encryption and intelligence
          </p>
        </div>

        {/* Bottom decoration */}
        <div className="mt-16 flex items-center justify-center space-x-2 text-muted-foreground animate-fade-in delay-700">
          <Clock className="w-4 h-4" />
          <span className="text-sm">Secure connections established in real time</span>
        </div>
      </div>
    </div>
  );
};

export default CoverPage;