import { useState, useRef, useEffect } from "react";
import { useWebSocket } from "@/hooks/use-websocket";
import { Button } from "@/components/ui/button";
import { 
  Play, 
  Pause, 
  Square, 
  X, 
  Layers 
} from "lucide-react";

interface VideoPlayerProps {
  onNavigate: (screen: 'splash' | 'auth' | 'dashboard' | 'video-player' | 'overlay-settings' | 'tutorial' | 'end') => void;
  videoSource?: string;
}

interface OverlayPosition {
  x: number;
  y: number;
  width: number;
  height: number;
  visible: boolean;
}

export default function VideoPlayer({ onNavigate, videoSource }: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const { lastMessage } = useWebSocket();
  
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [showControls, setShowControls] = useState(true);
  const [overlay, setOverlay] = useState<OverlayPosition>({
    x: 20,
    y: 20,
    width: 200,
    height: 200,
    visible: false
  });

  // Handle WebSocket commands
  useEffect(() => {
    if (!lastMessage) return;

    if (lastMessage.type === 'remote_command') {
      const { command } = lastMessage;
      
      switch (command) {
        case 'play':
          handlePlay();
          break;
        case 'pause':
          handlePause();
          break;
        case 'stop':
          handleStop();
          break;
        case 'light_on':
          setOverlay(prev => ({ ...prev, visible: true }));
          break;
        case 'light_off':
          setOverlay(prev => ({ ...prev, visible: false }));
          break;
      }
    }
  }, [lastMessage]);

  // Auto-hide controls
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowControls(false);
    }, 3000);

    return () => clearTimeout(timer);
  }, [showControls]);

  const handlePlay = () => {
    if (videoRef.current) {
      videoRef.current.play();
      setIsPlaying(true);
    }
  };

  const handlePause = () => {
    if (videoRef.current) {
      videoRef.current.pause();
      setIsPlaying(false);
    }
  };

  const handleStop = () => {
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
      setIsPlaying(false);
      setCurrentTime(0);
    }
  };

  const togglePlayPause = () => {
    if (isPlaying) {
      handlePause();
    } else {
      handlePlay();
    }
  };

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      setCurrentTime(videoRef.current.currentTime);
    }
  };

  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      setDuration(videoRef.current.duration);
    }
  };

  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  const progressPercentage = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div 
      className="fixed inset-0 z-50 bg-black video-player"
      onMouseMove={() => setShowControls(true)}
    >
      {/* Video Container */}
      <div className="relative w-full h-full">
        <video
          ref={videoRef}
          className="w-full h-full object-cover"
          src={videoSource}
          onTimeUpdate={handleTimeUpdate}
          onLoadedMetadata={handleLoadedMetadata}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
        />
        
        {/* Light Overlay */}
        {overlay.visible && (
          <div
            className="absolute bg-white/80 rounded-lg border-4 border-yellow-400 shadow-2xl animate-pulse"
            style={{
              top: `${overlay.y}%`,
              left: `${overlay.x}%`,
              width: `${overlay.width}px`,
              height: `${overlay.height}px`,
            }}
          />
        )}
        
        {/* Video Controls Overlay */}
        <div 
          className={`absolute bottom-4 left-4 right-4 bg-black/50 backdrop-blur-lg rounded-2xl p-4 transition-opacity video-controls ${
            showControls ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button
                onClick={togglePlayPause}
                className="w-12 h-12 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center transition-colors"
              >
                {isPlaying ? (
                  <Pause className="w-5 h-5 text-white" />
                ) : (
                  <Play className="w-5 h-5 text-white" />
                )}
              </Button>
              
              <Button
                onClick={handleStop}
                className="w-12 h-12 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center transition-colors"
              >
                <Square className="w-5 h-5 text-white" />
              </Button>
              
              <span className="text-white font-mono">
                {formatTime(currentTime)} / {formatTime(duration)}
              </span>
            </div>
            
            <div className="flex items-center space-x-3">
              <Button
                onClick={() => onNavigate('overlay-settings')}
                className="px-4 py-2 bg-lime-green/20 hover:bg-lime-green/30 text-lime-green rounded-lg transition-colors"
              >
                <Layers className="w-4 h-4 mr-2" />
                Overlay
              </Button>
              
              <Button
                onClick={() => onNavigate('dashboard')}
                className="w-12 h-12 bg-red-500/20 hover:bg-red-500/30 rounded-full flex items-center justify-center transition-colors"
              >
                <X className="w-5 h-5 text-red-400" />
              </Button>
            </div>
          </div>
          
          {/* Video Progress Bar */}
          <div className="mt-4">
            <div className="w-full h-2 bg-white/20 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-deep-purple to-electric-blue transition-all"
                style={{ width: `${progressPercentage}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
