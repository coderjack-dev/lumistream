import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useWebSocket } from "@/hooks/use-websocket";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { 
  Wifi, 
  WifiOff, 
  Video, 
  Upload, 
  Play, 
  Layers, 
  Terminal, 
  User, 
  FolderOpen 
} from "lucide-react";

interface DashboardProps {
  onNavigate: (screen: 'splash' | 'auth' | 'dashboard' | 'video-player' | 'overlay-settings' | 'tutorial' | 'end', data?: any) => void;
}

export default function Dashboard({ onNavigate }: DashboardProps) {
  const { user, logout } = useAuth();
  const { 
    isConnected, 
    connectionStatus, 
    recentCommands, 
    connect, 
    disconnect 
  } = useWebSocket();
  const { toast } = useToast();

  const [websocketUrl, setWebsocketUrl] = useState("");
  const [videoSource, setVideoSource] = useState("");
  const [showUserMenu, setShowUserMenu] = useState(false);

  const handleConnect = () => {
    if (websocketUrl.trim()) {
      connect(websocketUrl);
      toast({
        title: "Connecting...",
        description: "Attempting to connect to WebSocket server",
      });
    } else {
      connect(); // Use default URL
      toast({
        title: "Connecting...",
        description: "Connecting to default WebSocket server",
      });
    }
  };

  const handleDisconnect = () => {
    disconnect();
    toast({
      title: "Disconnected",
      description: "WebSocket connection closed",
    });
  };

  const handleLoadVideo = () => {
    if (videoSource.trim()) {
      onNavigate('video-player', { videoSource });
    } else {
      toast({
        title: "No video source",
        description: "Please enter a video URL or select a file",
        variant: "destructive",
      });
    }
  };

  const handleSelectFile = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'video/*';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        const url = URL.createObjectURL(file);
        setVideoSource(url);
        toast({
          title: "File selected",
          description: `Selected: ${file.name}`,
        });
      }
    };
    input.click();
  };

  const handleLogout = async () => {
    await logout();
    toast({
      title: "Logged out",
      description: "You have been successfully logged out",
    });
  };

  return (
    <div className="min-h-screen px-4 py-6">
      {/* Header with Connection Status */}
      <div className="flex items-center justify-between mb-6 animate-slide-up">
        <div>
          <h1 className="text-2xl font-bold text-white">ProjectorPro</h1>
          <p className="text-gray-300">Welcome, {user?.fullName || user?.username}</p>
        </div>
        
        <div className="flex items-center space-x-3">
          <div className={`flex items-center space-x-2 px-3 py-2 rounded-full ${
            isConnected 
              ? 'bg-lime-green/20 border border-lime-green/30' 
              : 'bg-red-500/20 border border-red-500/30'
          }`}>
            <div className={`w-2 h-2 rounded-full animate-pulse ${
              isConnected ? 'bg-lime-green' : 'bg-red-500'
            }`}></div>
            <span className={`text-xs font-medium ${
              isConnected ? 'text-lime-300' : 'text-red-300'
            }`}>
              {connectionStatus}
            </span>
          </div>
          
          <div className="relative">
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="w-10 h-10 bg-gradient-to-r from-deep-purple to-electric-blue rounded-full flex items-center justify-center"
            >
              <User className="w-5 h-5 text-white" />
            </button>
            
            {showUserMenu && (
              <div className="absolute right-0 top-12 bg-white/10 backdrop-blur-lg rounded-xl p-2 shadow-xl border border-white/20 min-w-[120px]">
                <button
                  onClick={handleLogout}
                  className="w-full text-left px-3 py-2 text-sm text-white hover:bg-white/10 rounded-lg transition-colors"
                >
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* WebSocket Configuration Card */}
      <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 shadow-xl border border-white/20 mb-6 animate-slide-up">
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
          <Wifi className="mr-3 text-bright-cyan" />
          Server Connection
        </h3>
        
        <div className="space-y-4">
          <div>
            <Label className="block text-sm font-medium text-gray-200 mb-2">WebSocket URL</Label>
            <Input
              value={websocketUrl}
              onChange={(e) => setWebsocketUrl(e.target.value)}
              placeholder="ws://localhost:8080 (leave empty for default)"
              className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-bright-cyan focus:ring-2 focus:ring-bright-cyan/50 transition-all"
            />
          </div>
          
          <div className="flex space-x-3">
            <Button
              onClick={handleConnect}
              disabled={isConnected}
              className="flex-1 py-3 bg-gradient-to-r from-lime-green to-bright-cyan text-white font-semibold rounded-xl shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300"
            >
              <Wifi className="w-4 h-4 mr-2" />
              Connect
            </Button>
            <Button
              onClick={handleDisconnect}
              disabled={!isConnected}
              className="flex-1 py-3 bg-gradient-to-r from-red-500 to-red-600 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300"
            >
              <WifiOff className="w-4 h-4 mr-2" />
              Disconnect
            </Button>
          </div>
        </div>
      </div>

      {/* Video Controls Card */}
      <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 shadow-xl border border-white/20 mb-6 animate-slide-up">
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
          <Video className="mr-3 text-electric-blue" />
          Video Source
        </h3>
        
        <div className="space-y-4">
          <div>
            <Label className="block text-sm font-medium text-gray-200 mb-2">Video File or URL</Label>
            <div className="flex space-x-3">
              <Input
                value={videoSource}
                onChange={(e) => setVideoSource(e.target.value)}
                placeholder="Enter video URL or select file"
                className="flex-1 px-4 py-3 bg-white/5 border border-white/20 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-bright-cyan focus:ring-2 focus:ring-bright-cyan/50 transition-all"
              />
              <Button
                onClick={handleSelectFile}
                className="px-4 py-3 bg-electric-blue hover:bg-blue-600 text-white rounded-xl transition-colors"
              >
                <FolderOpen className="w-4 h-4" />
              </Button>
            </div>
          </div>
          
          <Button
            onClick={handleLoadVideo}
            className="w-full py-3 bg-gradient-to-r from-deep-purple to-electric-blue text-white font-semibold rounded-xl shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300"
          >
            <Upload className="w-4 h-4 mr-2" />
            Load Video
          </Button>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 gap-4 mb-6 animate-slide-up">
        <Button
          onClick={() => onNavigate('video-player')}
          className="p-6 bg-gradient-to-br from-deep-purple to-electric-blue rounded-2xl shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300 text-center h-auto"
        >
          <div className="flex flex-col items-center">
            <Play className="w-8 h-8 mb-2" />
            <p className="font-semibold">Start Projection</p>
          </div>
        </Button>
        
        <Button
          onClick={() => onNavigate('overlay-settings')}
          className="p-6 bg-gradient-to-br from-lime-green to-bright-cyan rounded-2xl shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300 text-center h-auto"
        >
          <div className="flex flex-col items-center">
            <Layers className="w-8 h-8 mb-2" />
            <p className="font-semibold">Light Overlay</p>
          </div>
        </Button>
      </div>

      {/* Recent Commands */}
      <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 shadow-xl border border-white/20 animate-slide-up">
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
          <Terminal className="mr-3 text-lime-green" />
          Recent Commands
        </h3>
        
        <div className="space-y-2">
          {recentCommands.length > 0 ? (
            recentCommands.map((cmd, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                <span className="text-gray-300">{cmd.command}</span>
                <span className="text-xs text-gray-400">
                  {new Date(cmd.timestamp).toLocaleTimeString()}
                </span>
              </div>
            ))
          ) : (
            <div className="p-3 bg-white/5 rounded-lg text-center text-gray-400">
              No recent commands
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
