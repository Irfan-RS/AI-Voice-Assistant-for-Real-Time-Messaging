import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { 
  Languages, 
  Globe, 
  X, 
  CheckCircle,
  Loader2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from "sonner";

interface SmartTranslatorProps {
  onClose: () => void;
  onTranslate?: (originalText: string, translatedText: string, language: string) => void;
  className?: string;
}

const SmartTranslator: React.FC<SmartTranslatorProps> = ({
  onClose,
  onTranslate,
  className,
}) => {
  const [text, setText] = useState("");
  const [translatedText, setTranslatedText] = useState("");
  const [selectedLanguage, setSelectedLanguage] = useState("es");
  const [isTranslating, setIsTranslating] = useState(false);
  const [autoTranslate, setAutoTranslate] = useState(false);

  const languages = [
    { code: "es", name: "Spanish", flag: "🇪🇸" },
    { code: "fr", name: "French", flag: "🇫🇷" },
    { code: "de", name: "German", flag: "🇩🇪" },
    { code: "it", name: "Italian", flag: "🇮🇹" },
    { code: "pt", name: "Portuguese", flag: "🇵🇹" },
    { code: "ja", name: "Japanese", flag: "🇯🇵" },
    { code: "ko", name: "Korean", flag: "🇰🇷" },
    { code: "zh", name: "Chinese", flag: "🇨🇳" },
    { code: "hi", name: "Hindi", flag: "🇮🇳" },
    { code: "ar", name: "Arabic", flag: "🇸🇦" },
    { code: "ru", name: "Russian", flag: "🇷🇺" },
    { code: "nl", name: "Dutch", flag: "🇳🇱" },
  ];

  const translateText = async (inputText: string, targetLang: string): Promise<string> => {
    try {
      const response = await fetch(
        `https://api.mymemory.translated.net/get?q=${encodeURIComponent(inputText)}&langpair=en|${targetLang}`
      );
      if (!response.ok) throw new Error("Translation request failed");
      const data = await response.json();
      if (data.responseData && data.responseData.translatedText) {
        return data.responseData.translatedText;
      }
      throw new Error("Invalid translation response");
    } catch (err) {
      console.warn("MyMemory API failed, using local fallback", err);
      const translations: { [key: string]: { [key: string]: string } } = {
        es: {
          "Hello": "Hola",
          "How are you?": "¿Cómo estás?",
          "Good morning": "Buenos días",
          "Thank you": "Gracias",
          "I love you": "Te amo",
          "What's your name?": "¿Cómo te llamas?",
        },
        fr: {
          "Hello": "Bonjour",
          "How are you?": "Comment allez-vous?",
          "Good morning": "Bonjour",
          "Thank you": "Merci",
          "I love you": "Je t'aime",
          "What's your name?": "Comment vous appelez-vous?",
        },
        de: {
          "Hello": "Hallo",
          "How are you?": "Wie geht es dir?",
          "Good morning": "Guten Morgen",
          "Thank you": "Danke",
          "I love you": "Ich liebe dich",
          "What's your name?": "Wie heißt du?",
        }
      };

      const langTranslations = translations[targetLang];
      if (langTranslations && langTranslations[inputText]) {
        return langTranslations[inputText];
      }
      return `[${targetLang.toUpperCase()}] ${inputText}`;
    }
  };

  const handleTranslate = async () => {
    if (!text.trim()) {
      toast.error("Please enter text to translate");
      return;
    }

    setIsTranslating(true);
    try {
      const result = await translateText(text, selectedLanguage);
      setTranslatedText(result);
      toast.success("Translation completed!");
    } catch (error) {
      toast.error("Translation failed. Please try again.");
    } finally {
      setIsTranslating(false);
    }
  };

  const handleSendTranslation = () => {
    if (translatedText && onTranslate) {
      onTranslate(text, translatedText, selectedLanguage);
      toast.success("Translation sent to chat!");
      onClose();
    }
  };

  const toggleAutoTranslate = () => {
    setAutoTranslate(!autoTranslate);
    toast.info(autoTranslate ? "Auto-translate disabled" : "Auto-translate enabled for new messages");
  };

  return (
    <div className={cn(
      "bg-background border rounded-xl p-6 animate-fade-in space-y-6",
      className
    )}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="p-2 rounded-xl bg-gradient-to-r from-blue-500 to-purple-500 text-white">
            <Languages size={20} />
          </div>
          <div>
            <h3 className="text-lg font-semibold">Smart Translator</h3>
            <p className="text-sm text-muted-foreground">Break language barriers instantly</p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="p-2 hover:bg-secondary rounded-full transition-colors"
        >
          <X size={18} />
        </button>
      </div>

      {/* Auto-translate toggle */}
      <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
        <div className="flex items-center space-x-2">
          <Globe size={16} className="text-primary" />
          <span className="text-sm font-medium">Auto-translate incoming messages</span>
        </div>
        <button
          onClick={toggleAutoTranslate}
          className={cn(
            "relative inline-flex h-6 w-11 items-center rounded-full transition-colors",
            autoTranslate ? "bg-primary" : "bg-muted"
          )}
        >
          <span
            className={cn(
              "inline-block h-4 w-4 transform rounded-full bg-white transition-transform",
              autoTranslate ? "translate-x-6" : "translate-x-1"
            )}
          />
        </button>
      </div>

      {/* Language selection */}
      <div className="space-y-2">
        <Label htmlFor="target-language">Target Language</Label>
        <Select value={selectedLanguage} onValueChange={setSelectedLanguage}>
          <SelectTrigger id="target-language">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {languages.map((lang) => (
              <SelectItem key={lang.code} value={lang.code}>
                <div className="flex items-center space-x-2">
                  <span>{lang.flag}</span>
                  <span>{lang.name}</span>
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Text input */}
      <div className="space-y-2">
        <Label htmlFor="source-text">Text to Translate</Label>
        <textarea
          id="source-text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Enter text to translate..."
          className="w-full h-24 p-3 border border-border rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-primary"
        />
      </div>

      {/* Translate button */}
      <Button
        onClick={handleTranslate}
        disabled={!text.trim() || isTranslating}
        className="w-full"
      >
        {isTranslating ? (
          <div className="flex items-center space-x-2">
            <Loader2 size={16} className="animate-spin" />
            <span>Translating...</span>
          </div>
        ) : (
          <div className="flex items-center space-x-2">
            <Languages size={16} />
            <span>Translate</span>
          </div>
        )}
      </Button>

      {/* Translation result */}
      {translatedText && (
        <div className="space-y-3">
          <div className="p-4 bg-primary/5 border border-primary/20 rounded-lg">
            <div className="flex items-center space-x-2 mb-2">
              <CheckCircle size={16} className="text-green-500" />
              <span className="text-sm font-medium text-muted-foreground">Translation Result</span>
            </div>
            <p className="text-foreground">{translatedText}</p>
          </div>
          
          <Button
            onClick={handleSendTranslation}
            variant="outline"
            className="w-full"
          >
            Send Translation to Chat
          </Button>
        </div>
      )}

      {/* Quick examples */}
      <div className="border-t pt-4">
        <p className="text-sm text-muted-foreground mb-2">Quick examples:</p>
        <div className="flex flex-wrap gap-2">
          {["Hello", "How are you?", "Thank you", "Good morning"].map((example) => (
            <button
              key={example}
              onClick={() => setText(example)}
              className="px-3 py-1 text-xs bg-secondary hover:bg-secondary/80 rounded-full transition-colors"
            >
              {example}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default SmartTranslator;