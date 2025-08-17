import { useState, useRef, useEffect } from "react";
import { useWebSocket } from "@/hooks/use-websocket";
import { Button } from "@/components/ui/button";
import { 
  Play, 
  Pause, 
  Square, 
  X, 
  Layers,
  Power 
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
  const [projectorActive, setProjectorActive] = useState(true);
  const [videoError, setVideoError] = useState<string | null>(null);
  const [connectionError, setConnectionError] = useState<string | null>(null);
  const [syncVideo, setSyncVideo] = useState<HTMLVideoElement | null>(null);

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
        case 'projector_on':
          setProjectorActive(true);
          setConnectionError(null);
          break;
        case 'projector_off':
          setProjectorActive(false);
          break;
        case 'mobile_light_on':
          setOverlay(prev => ({ ...prev, visible: true }));
          break;
        case 'mobile_light_off':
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
    if (!projectorActive) {
      return; // Don't play if projector is off
    }
    if (videoRef.current) {
      videoRef.current.play().catch(error => {
        setVideoError(`Playback failed: ${error.message}`);
      });
      setIsPlaying(true);
      setVideoError(null);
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
      // Sync the overlay video
      if (syncVideo && overlay.visible) {
        syncVideo.currentTime = videoRef.current.currentTime;
      }
    }
  };

  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      setDuration(videoRef.current.duration);
      setVideoError(null);
    }
  };

  const handleVideoError = () => {
    setVideoError("Failed to load video. Please check the source and try again.");
    setIsPlaying(false);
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
        {/* Projector Off Overlay */}
        {!projectorActive && (
          <div className="absolute inset-0 bg-black flex items-center justify-center z-10">
            <div className="text-center">
              <div className="w-16 h-16 mx-auto mb-4 bg-red-500/20 rounded-full flex items-center justify-center">
                <Power className="w-8 h-8 text-red-400" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">Projector is Off</h3>
              <p className="text-gray-400">Video is hidden from wall projection</p>
            </div>
          </div>
        )}

        {/* Video Error Overlay */}
        {videoError && (
          <div className="absolute inset-0 bg-red-900/50 flex items-center justify-center z-20">
            <div className="text-center bg-black/70 p-6 rounded-xl">
              <h3 className="text-lg font-semibold text-red-400 mb-2">Video Error</h3>
              <p className="text-gray-300">{videoError}</p>
            </div>
          </div>
        )}

        {/* Base Video - Hidden when mobile light is on */}
        <video
          ref={videoRef}
          className={`w-full h-full object-cover ${!projectorActive ? 'opacity-20' : overlay.visible ? 'opacity-0' : 'opacity-100'}`}
          src={videoSource}
          onTimeUpdate={handleTimeUpdate}
          onLoadedMetadata={handleLoadedMetadata}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          onError={handleVideoError}
        />
        
        {/* Mobile Light Overlay - Shows video only in illuminated area */}
        {overlay.visible && (
          <>
            {/* Dark overlay covering entire screen */}
            <div className="absolute inset-0 bg-black z-30" />
            
            {/* Illuminated area showing HD/4K video */}
            <div
              className="absolute z-40 overflow-hidden rounded-lg"
              style={{
                left: `${overlay.x}%`,
                top: `${overlay.y}%`,
                width: `${overlay.width}px`,
                height: `${overlay.height}px`,
              }}
            >
              {/* Clipped video matching main video timing */}
              <video
                className="absolute object-cover"
                src={videoSource}
                style={{
                  width: '100vw',
                  height: '100vh',
                  left: `-${(parseFloat(overlay.x.toString()) / 100) * window.innerWidth}px`,
                  top: `-${(parseFloat(overlay.y.toString()) / 100) * window.innerHeight}px`,
                }}
                ref={(el) => {
                  if (el && videoRef.current) {
                    setSyncVideo(el);
                    // Sync with main video
                    el.currentTime = videoRef.current.currentTime;
                    if (isPlaying && projectorActive) {
                      el.play().catch(() => {});
                    } else {
                      el.pause();
                    }
                  }
                }}
                muted
              />
              
              {/* Mobile light beam effect */}
              <div className="absolute inset-0 border-4 border-yellow-400 rounded-lg shadow-2xl shadow-yellow-400/50">
                <div className="absolute inset-0 bg-gradient-to-br from-yellow-400/30 to-white/20 rounded-sm animate-pulse" />
              </div>
              
              {/* Light glow effect */}
              <div className="absolute -inset-4 bg-gradient-radial from-yellow-300/40 via-yellow-400/20 to-transparent rounded-xl blur-md" />
            </div>
          </>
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
