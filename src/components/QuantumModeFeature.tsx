import React, { useState } from 'react';
import { Zap, Eye, EyeOff, X } from 'lucide-react';
import { toast } from 'sonner';

interface QuantumModeFeatureProps {
  onClose: () => void;
}

const QuantumModeFeature: React.FC<QuantumModeFeatureProps> = ({ onClose }) => {
  const [isQuantumActive, setIsQuantumActive] = useState(false);
  const [quantumIntensity, setQuantumIntensity] = useState(50);

  const handleToggleQuantum = () => {
    setIsQuantumActive(!isQuantumActive);
    if (!isQuantumActive) {
      toast.success("⚡ Quantum mode activated! Messages now exist in superposition.");
    } else {
      toast.info("🔄 Quantum mode deactivated. Reality restored.");
    }
  };

  return (
    <div className="p-6 bg-gradient-to-br from-background to-primary/5 border-t">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Zap className="w-5 h-5 text-primary" />
          <h3 className="text-lg font-semibold">Quantum Message Mode</h3>
        </div>
        <button
          onClick={onClose}
          className="p-1 hover:bg-secondary rounded-md transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="space-y-4">
        <p className="text-sm text-muted-foreground">
          In quantum mode, messages exist in multiple states simultaneously until observed by the recipient.
        </p>

        {/* Quantum Toggle */}
        <div className="flex items-center justify-between p-4 bg-card rounded-xl border">
          <div className="flex items-center gap-3">
            {isQuantumActive ? (
              <Eye className="w-5 h-5 text-primary" />
            ) : (
              <EyeOff className="w-5 h-5 text-muted-foreground" />
            )}
            <div>
              <p className="font-medium">Quantum Superposition</p>
              <p className="text-xs text-muted-foreground">
                {isQuantumActive ? "Messages are quantum entangled" : "Classical messaging mode"}
              </p>
            </div>
          </div>
          <button
            onClick={handleToggleQuantum}
            className={`w-12 h-6 rounded-full transition-colors ${
              isQuantumActive ? 'bg-primary' : 'bg-muted'
            }`}
          >
            <div
              className={`w-4 h-4 bg-white rounded-full transition-transform ${
                isQuantumActive ? 'translate-x-7' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        {/* Quantum Intensity Slider */}
        {isQuantumActive && (
          <div className="p-4 bg-card rounded-xl border animate-fade-in">
            <label className="block text-sm font-medium mb-2">
              Quantum Intensity: {quantumIntensity}%
            </label>
            <input
              type="range"
              min="0"
              max="100"
              value={quantumIntensity}
              onChange={(e) => setQuantumIntensity(Number(e.target.value))}
              className="w-full h-2 bg-muted rounded-lg appearance-none cursor-pointer"
            />
            <div className="flex justify-between text-xs text-muted-foreground mt-1">
              <span>Classical</span>
              <span>Pure Quantum</span>
            </div>
          </div>
        )}

        {/* Quantum Effects */}
        {isQuantumActive && (
          <div className="grid grid-cols-2 gap-3 animate-fade-in">
            <div className="p-3 bg-card/50 rounded-lg border border-primary/20">
              <p className="text-xs font-medium text-primary">Schrödinger Effect</p>
              <p className="text-xs text-muted-foreground mt-1">
                Messages are both sent and unsent until read
              </p>
            </div>
            <div className="p-3 bg-card/50 rounded-lg border border-purple-500/20">
              <p className="text-xs font-medium text-purple-500">Quantum Tunneling</p>
              <p className="text-xs text-muted-foreground mt-1">
                Messages may appear before being sent
              </p>
            </div>
          </div>
        )}

        <div className="flex gap-2">
          <button
            onClick={() => {
              toast.info("⚛️ Quantum particles aligned for optimal messaging!");
              onClose();
            }}
            className="flex-1 px-4 py-2 bg-primary text-primary-foreground rounded-xl hover:bg-primary/90 transition-colors"
          >
            Apply Quantum Settings
          </button>
        </div>
      </div>
    </div>
  );
};

export default QuantumModeFeature;