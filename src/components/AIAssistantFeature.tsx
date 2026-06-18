import React, { useState } from 'react';
import { Brain, Send, Sparkles, X, Bot } from 'lucide-react';
import { toast } from 'sonner';

interface AIAssistantFeatureProps {
  onClose: () => void;
  onSuggestionApply: (suggestion: string) => void;
}

const AIAssistantFeature: React.FC<AIAssistantFeatureProps> = ({ onClose, onSuggestionApply }) => {
  const [prompt, setPrompt] = useState('');
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);

  const quickPrompts = [
    "Make this message more friendly",
    "Help me respond professionally", 
    "Suggest conversation starters",
    "Make this sound more casual",
    "Help me apologize sincerely",
    "Write a witty response"
  ];

  const handleGenerateSuggestions = async () => {
    if (!prompt.trim()) return;
    
    setIsGenerating(true);
    
    // Simulate AI response generation
    setTimeout(() => {
      const mockSuggestions = [
        `Here's a thoughtful response: "${prompt}" - perhaps you could add more context about your feelings?`,
        `Try this approach: Consider mentioning specific examples to make your point clearer.`,
        `Alternative suggestion: You might want to acknowledge their perspective first before sharing yours.`,
        `Creative idea: Add a touch of humor while keeping the tone appropriate for the situation.`
      ];
      
      setSuggestions(mockSuggestions);
      setIsGenerating(false);
      toast.success("AI suggestions generated!");
    }, 1500);
  };

  const handleApplySuggestion = (suggestion: string) => {
    onSuggestionApply(suggestion);
    toast.success("Suggestion applied to your message!");
    onClose();
  };

  return (
    <div className="p-6 bg-gradient-to-br from-background to-purple/5 border-t max-h-96 overflow-y-auto">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Brain className="w-5 h-5 text-purple-500" />
          <h3 className="text-lg font-semibold">AI Conversation Assistant</h3>
        </div>
        <button
          onClick={onClose}
          className="p-1 hover:bg-secondary rounded-md transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="space-y-4">
        {/* Prompt Input */}
        <div className="space-y-2">
          <label className="text-sm font-medium">Ask AI for help:</label>
          <div className="flex gap-2">
            <input
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="How can I respond to this message?"
              className="flex-1 px-3 py-2 bg-card border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
              onKeyDown={(e) => e.key === 'Enter' && handleGenerateSuggestions()}
            />
            <button
              onClick={handleGenerateSuggestions}
              disabled={!prompt.trim() || isGenerating}
              className="px-4 py-2 bg-purple-500 text-white rounded-xl hover:bg-purple-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
            >
              {isGenerating ? (
                <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        {/* Quick Prompts */}
        <div className="space-y-2">
          <label className="text-sm font-medium">Quick suggestions:</label>
          <div className="grid grid-cols-2 gap-2">
            {quickPrompts.map((quickPrompt, index) => (
              <button
                key={index}
                onClick={() => setPrompt(quickPrompt)}
                className="p-2 text-xs bg-card hover:bg-card/80 border border-border rounded-lg text-left transition-colors"
              >
                {quickPrompt}
              </button>
            ))}
          </div>
        </div>

        {/* AI Suggestions */}
        {suggestions.length > 0 && (
          <div className="space-y-2 animate-fade-in">
            <label className="text-sm font-medium flex items-center gap-1">
              <Bot className="w-4 h-4 text-purple-500" />
              AI Suggestions:
            </label>
            <div className="space-y-2">
              {suggestions.map((suggestion, index) => (
                <div
                  key={index}
                  className="p-3 bg-card border border-border rounded-xl hover:border-purple-500/50 transition-colors group cursor-pointer"
                  onClick={() => handleApplySuggestion(suggestion)}
                >
                  <p className="text-sm text-muted-foreground group-hover:text-foreground transition-colors">
                    {suggestion}
                  </p>
                  <div className="flex items-center justify-between mt-2">
                    <div className="flex items-center gap-1 text-xs text-purple-500">
                      <Sparkles className="w-3 h-3" />
                      <span>AI Generated</span>
                    </div>
                    <button className="text-xs text-primary opacity-0 group-hover:opacity-100 transition-opacity">
                      Apply →
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {isGenerating && (
          <div className="flex items-center justify-center py-8 animate-fade-in">
            <div className="flex items-center gap-2 text-muted-foreground">
              <div className="w-5 h-5 border-2 border-primary/20 border-t-primary rounded-full animate-spin" />
              <span className="text-sm">AI is thinking...</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AIAssistantFeature;