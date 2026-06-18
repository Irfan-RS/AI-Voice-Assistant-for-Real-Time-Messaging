
import React, { useState } from "react";
import { cn } from "@/lib/utils";
import { Image, Send, Sparkles, X } from "lucide-react";
import { generateImage } from "@/lib/data";
import { toast } from "sonner";

interface ImageGeneratorProps {
  onImageGenerated: (imageUrl: string) => void;
  onClose: () => void;
  className?: string;
}

const ImageGenerator: React.FC<ImageGeneratorProps> = ({
  onImageGenerated,
  onClose,
  className,
}) => {
  const [prompt, setPrompt] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      toast.error("Please enter a prompt");
      return;
    }

    setIsGenerating(true);
    try {
      // Enhanced prompt processing for better AI image generation
      let enhancedPrompt = prompt.trim();
      
      // Add style modifiers based on prompt content
      if (enhancedPrompt.toLowerCase().includes('nature') || enhancedPrompt.toLowerCase().includes('landscape')) {
        enhancedPrompt += ", photorealistic, high quality, detailed, 8k resolution";
      } else if (enhancedPrompt.toLowerCase().includes('person') || enhancedPrompt.toLowerCase().includes('portrait')) {
        enhancedPrompt += ", professional portrait, high quality, detailed facial features";
      } else if (enhancedPrompt.toLowerCase().includes('tech') || enhancedPrompt.toLowerCase().includes('futuristic')) {
        enhancedPrompt += ", cyberpunk style, neon lights, high-tech, futuristic";
      } else {
        enhancedPrompt += ", artistic, creative, high quality, detailed";
      }
      
      const imageResult = await generateImage(enhancedPrompt);
      setGeneratedImage(imageResult.url);
      toast.success("🎨 Quantum image materialized successfully!");
    } catch (error) {
      console.error("Error generating image:", error);
      toast.error("Failed to generate image. The quantum realm is unstable.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSend = () => {
    if (generatedImage) {
      onImageGenerated(generatedImage);
      onClose();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleGenerate();
    } else if (e.key === "Escape") {
      onClose();
    }
  };

  return (
    <div className={cn(
      "p-4 bg-background border rounded-xl animate-fade-in",
      className
    )}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-medium flex items-center">
          <Sparkles size={18} className="text-primary mr-2" />
          Generate Image
        </h3>
        <button
          onClick={onClose}
          className="p-1 rounded-full hover:bg-secondary transition-colors"
          aria-label="Close image generator"
        >
          <X size={18} />
        </button>
      </div>

      <div className="space-y-4">
        <div className="relative">
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Describe the image you want to generate..."
            className="w-full p-3 pr-12 rounded-xl border bg-secondary focus:outline-none focus:ring-2 focus:ring-primary/20 resize-none min-h-[100px]"
            disabled={isGenerating}
          />
          <button
            onClick={handleGenerate}
            disabled={isGenerating || !prompt.trim()}
            className="absolute right-3 bottom-3 p-2 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            aria-label="Generate image"
          >
            <Sparkles size={18} />
          </button>
        </div>

        {isGenerating ? (
          <div className="h-64 flex items-center justify-center bg-secondary rounded-xl border">
            <div className="flex flex-col items-center space-y-3">
              <div className="animate-pulse bg-primary/20 rounded-full p-3">
                <Sparkles size={24} className="text-primary" />
              </div>
              <p className="text-muted-foreground">Generating your image...</p>
            </div>
          </div>
        ) : generatedImage ? (
          <div className="relative rounded-xl overflow-hidden border">
            <img
              src={generatedImage}
              alt="Generated image"
              className="w-full h-auto max-h-64 object-contain bg-secondary"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 hover:opacity-100 transition-opacity flex items-end justify-center p-4">
              <button
                onClick={handleSend}
                className="bg-primary text-primary-foreground rounded-lg px-4 py-2 flex items-center space-x-2 hover:bg-primary/90 transition-colors"
              >
                <Send size={16} />
                <span>Send</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="h-64 flex items-center justify-center bg-secondary rounded-xl border">
            <div className="flex flex-col items-center space-y-3 text-muted-foreground">
              <Image size={48} className="opacity-30" />
              <p>Enter a prompt to generate an image</p>
            </div>
          </div>
        )}

        {generatedImage && (
          <div className="flex justify-end space-x-3">
            <button
              onClick={() => {
                setGeneratedImage(null);
                setPrompt("");
              }}
              className="px-4 py-2 rounded-lg border bg-secondary hover:bg-secondary/80 transition-colors"
            >
              Try Again
            </button>
            <button
              onClick={handleSend}
              className="px-4 py-2 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors flex items-center space-x-2"
            >
              <Send size={16} />
              <span>Send</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ImageGenerator;
