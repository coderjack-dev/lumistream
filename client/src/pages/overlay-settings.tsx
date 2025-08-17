import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { X, Eye, Save } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import type { OverlaySettings, InsertOverlaySettings } from "@shared/schema";

interface OverlaySettingsProps {
  onNavigate: (screen: 'splash' | 'auth' | 'dashboard' | 'video-player' | 'overlay-settings' | 'tutorial' | 'end') => void;
}

export default function OverlaySettingsPage({ onNavigate }: OverlaySettingsProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [settings, setSettings] = useState({
    x: "20",
    y: "20",
    width: "200",
    height: "200"
  });
  
  const [showPreview, setShowPreview] = useState(false);

  // Fetch current overlay settings
  const { data: overlaySettings } = useQuery<OverlaySettings>({
    queryKey: ['/api/overlay-settings'],
  });

  // Update settings mutation
  const updateSettingsMutation = useMutation({
    mutationFn: async (data: InsertOverlaySettings) => {
      const response = await apiRequest("PUT", "/api/overlay-settings", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/overlay-settings'] });
      toast({
        title: "Settings saved",
        description: "Overlay settings have been updated successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Save failed",
        description: error.message || "Failed to save overlay settings",
        variant: "destructive",
      });
    },
  });

  // Load existing settings
  useEffect(() => {
    if (overlaySettings) {
      setSettings({
        x: overlaySettings.x,
        y: overlaySettings.y,
        width: overlaySettings.width,
        height: overlaySettings.height,
      });
    }
  }, [overlaySettings]);

  const handleSliderChange = (field: keyof typeof settings, value: string) => {
    setSettings(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = () => {
    updateSettingsMutation.mutate(settings);
  };

  const handleTestOverlay = () => {
    setShowPreview(true);
    setTimeout(() => setShowPreview(false), 3000);
    toast({
      title: "Overlay preview",
      description: "Overlay is visible for 3 seconds",
    });
  };

  const previewStyle = {
    top: `${parseInt(settings.y)}%`,
    left: `${parseInt(settings.x)}%`,
    width: `${Math.min(parseInt(settings.width) * 0.2, 80)}px`, // Scale down for preview
    height: `${Math.min(parseInt(settings.height) * 0.2, 80)}px`, // Scale down for preview
  };

  return (
    <div className="fixed inset-0 z-40 px-4 py-8">
      <div className="max-w-md mx-auto">
        <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 shadow-xl border border-white/20 animate-slide-up">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-white">Light Overlay Settings</h3>
            <Button
              onClick={() => onNavigate('dashboard')}
              className="w-8 h-8 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center transition-colors p-0"
            >
              <X className="w-4 h-4 text-white" />
            </Button>
          </div>
          
          <div className="space-y-6">
            {/* Position Controls */}
            <div>
              <Label className="block text-sm font-medium text-gray-200 mb-3">Position</Label>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="block text-xs text-gray-300 mb-1">X Position (%)</Label>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={settings.x}
                    onChange={(e) => handleSliderChange('x', e.target.value)}
                    className="w-full h-2 bg-white/20 rounded-lg appearance-none slider"
                  />
                  <div className="text-center text-xs text-gray-400 mt-1">{settings.x}%</div>
                </div>
                <div>
                  <Label className="block text-xs text-gray-300 mb-1">Y Position (%)</Label>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={settings.y}
                    onChange={(e) => handleSliderChange('y', e.target.value)}
                    className="w-full h-2 bg-white/20 rounded-lg appearance-none slider"
                  />
                  <div className="text-center text-xs text-gray-400 mt-1">{settings.y}%</div>
                </div>
              </div>
            </div>
            
            {/* Size Controls */}
            <div>
              <Label className="block text-sm font-medium text-gray-200 mb-3">Size</Label>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="block text-xs text-gray-300 mb-1">Width (px)</Label>
                  <input
                    type="range"
                    min="50"
                    max="500"
                    value={settings.width}
                    onChange={(e) => handleSliderChange('width', e.target.value)}
                    className="w-full h-2 bg-white/20 rounded-lg appearance-none slider"
                  />
                  <div className="text-center text-xs text-gray-400 mt-1">{settings.width}px</div>
                </div>
                <div>
                  <Label className="block text-xs text-gray-300 mb-1">Height (px)</Label>
                  <input
                    type="range"
                    min="50"
                    max="500"
                    value={settings.height}
                    onChange={(e) => handleSliderChange('height', e.target.value)}
                    className="w-full h-2 bg-white/20 rounded-lg appearance-none slider"
                  />
                  <div className="text-center text-xs text-gray-400 mt-1">{settings.height}px</div>
                </div>
              </div>
            </div>
            
            {/* Preview */}
            <div>
              <Label className="block text-sm font-medium text-gray-200 mb-3">Preview</Label>
              <div className="relative w-full h-32 bg-black/50 rounded-lg border border-white/20 overflow-hidden">
                <div
                  className="absolute bg-white/60 border-2 border-yellow-400 rounded transition-all"
                  style={previewStyle}
                />
                {showPreview && (
                  <div className="absolute inset-0 bg-white/10 flex items-center justify-center">
                    <span className="text-white text-sm">Live Preview Active</span>
                  </div>
                )}
              </div>
            </div>
            
            {/* Action Buttons */}
            <div className="flex space-x-3">
              <Button
                onClick={handleTestOverlay}
                className="flex-1 py-3 bg-gradient-to-r from-lime-green to-bright-cyan text-white font-semibold rounded-xl shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300"
              >
                <Eye className="w-4 h-4 mr-2" />
                Test Overlay
              </Button>
              
              <Button
                onClick={handleSave}
                disabled={updateSettingsMutation.isPending}
                className="flex-1 py-3 bg-gradient-to-r from-deep-purple to-electric-blue text-white font-semibold rounded-xl shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300"
              >
                <Save className="w-4 h-4 mr-2" />
                Save Settings
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
