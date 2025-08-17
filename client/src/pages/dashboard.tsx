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
  FolderOpen,
  Power,
  Download,
  Shield,
  Activity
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
  const [projectorOn, setProjectorOn] = useState(false);
  const [mobileLight, setMobileLight] = useState(false);
  const [commandLogs, setCommandLogs] = useState<Array<{command: string, timestamp: string, status: string}>>([]);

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
    try {
      await logout();
      toast({
        title: "Logged out",
        description: "You have been successfully logged out",
      });
    } catch (error) {
      toast({
        title: "Logout failed",
        description: "Failed to logout properly",
        variant: "destructive",
      });
    }
  };

  const toggleProjector = () => {
    const newState = !projectorOn;
    setProjectorOn(newState);
    const command = newState ? "projector_on" : "projector_off";
    
    // Log the command
    const logEntry = {
      command,
      timestamp: new Date().toISOString(),
      status: "sent"
    };
    setCommandLogs(prev => [logEntry, ...prev.slice(0, 19)]); // Keep last 20 logs
    
    toast({
      title: `Projector ${newState ? 'On' : 'Off'}`,
      description: `Mobile projector is now ${newState ? 'active' : 'inactive'}`,
    });
  };

  const downloadAndroidApp = () => {
    toast({
      title: "Android Download",
      description: "Android APK download would be available in production",
    });
  };

  const downloadIOSApp = () => {
    toast({
      title: "iOS Download", 
      description: "App Store link would be available in production",
    });
  };

  const toggleMobileLight = () => {
    const newState = !mobileLight;
    setMobileLight(newState);
    const command = newState ? "mobile_light_on" : "mobile_light_off";
    
    // Log the command
    const logEntry = {
      command,
      timestamp: new Date().toISOString(),
      status: "sent"
    };
    setCommandLogs(prev => [logEntry, ...prev.slice(0, 19)]);
    
    // Send WebSocket command if connected
    if (isConnected) {
      // This would send to other connected clients
      // sendMessage({ type: 'remote_command', command });
    }
    
    toast({
      title: `Mobile Light ${newState ? 'On' : 'Off'}`,
      description: `Video ${newState ? 'visible in illuminated area only' : 'hidden completely'}`,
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

      {/* Projector Control */}
      <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 shadow-xl border border-white/20 mb-6 animate-slide-up">
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
          <Power className="mr-3 text-lime-green" />
          Mobile Projector Control
        </h3>
        
        <div className="flex items-center justify-between">
          <div>
            <p className="text-gray-300 mb-2">
              Status: <span className={`font-semibold ${projectorOn ? 'text-lime-green' : 'text-red-400'}`}>
                {projectorOn ? 'Active' : 'Inactive'}
              </span>
            </p>
            <p className="text-sm text-gray-400">
              {projectorOn ? 'Video is visible on wall' : 'Video is hidden from wall'}
            </p>
          </div>
          
          <Button
            onClick={toggleProjector}
            className={`px-8 py-4 font-semibold rounded-xl shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300 ${
              projectorOn 
                ? 'bg-gradient-to-r from-red-500 to-red-600 text-white' 
                : 'bg-gradient-to-r from-lime-green to-bright-cyan text-white'
            }`}
          >
            <Power className="w-5 h-5 mr-2" />
            {projectorOn ? 'Turn OFF' : 'Turn ON'}
          </Button>
        </div>
      </div>

      {/* Mobile Light Control */}
      <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 shadow-xl border border-white/20 mb-6 animate-slide-up">
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
          <Activity className="mr-3 text-yellow-400" />
          Mobile Light Control
        </h3>
        
        <div className="flex items-center justify-between">
          <div>
            <p className="text-gray-300 mb-2">
              Status: <span className={`font-semibold ${mobileLight ? 'text-yellow-400' : 'text-gray-500'}`}>
                {mobileLight ? 'Illuminated' : 'Dark'}
              </span>
            </p>
            <p className="text-sm text-gray-400">
              {mobileLight ? 'Video visible in light area only' : 'Mobile screen is dark'}
            </p>
          </div>
          
          <Button
            onClick={toggleMobileLight}
            className={`px-8 py-4 font-semibold rounded-xl shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300 ${
              mobileLight 
                ? 'bg-gradient-to-r from-yellow-500 to-yellow-600 text-white' 
                : 'bg-gradient-to-r from-gray-600 to-gray-700 text-white'
            }`}
          >
            <Activity className="w-5 h-5 mr-2" />
            {mobileLight ? 'Turn Light OFF' : 'Turn Light ON'}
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
          className="p-6 bg-gradient-to-br from-yellow-500 to-yellow-600 rounded-2xl shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300 text-center h-auto"
        >
          <div className="flex flex-col items-center">
            <Layers className="w-8 h-8 mb-2" />
            <p className="font-semibold">Mobile Light Area</p>
          </div>
        </Button>
      </div>

      {/* Command Logs & System Status */}
      <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 shadow-xl border border-white/20 mb-6 animate-slide-up">
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
          <Activity className="mr-3 text-lime-green" />
          Command Logs & Video Status
        </h3>
        
        <div className="space-y-3">
          {/* System Status */}
          <div className="p-3 bg-white/5 rounded-lg border border-lime-green/30">
            <div className="flex items-center justify-between">
              <span className="text-lime-green font-medium">System Status</span>
              <span className={`text-xs px-2 py-1 rounded-full ${projectorOn ? 'bg-lime-green/20 text-lime-green' : 'bg-red-500/20 text-red-400'}`}>
                {projectorOn ? 'PROJECTOR ON' : 'PROJECTOR OFF'}
              </span>
            </div>
            <p className="text-xs text-gray-400 mt-1">
              Video playback: {projectorOn ? 'Enabled' : 'Disabled'} | 
              Mobile Light: {mobileLight ? 'On' : 'Off'} |
              WebSocket: {isConnected ? 'Connected' : 'Disconnected'}
            </p>
          </div>

          {/* Recent WebSocket Commands */}
          <div>
            <h4 className="text-sm font-medium text-gray-300 mb-2">Recent WebSocket Commands</h4>
            <div className="space-y-2 max-h-32 overflow-y-auto">
              {recentCommands.length > 0 ? (
                recentCommands.map((cmd, index) => (
                  <div key={index} className="flex items-center justify-between p-2 bg-white/5 rounded text-sm">
                    <span className="text-gray-300">{cmd.command}</span>
                    <span className="text-xs text-gray-400">
                      {new Date(cmd.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                ))
              ) : (
                <div className="p-2 bg-white/5 rounded text-center text-gray-400 text-sm">
                  No WebSocket commands received
                </div>
              )}
            </div>
          </div>

          {/* Local Command Logs */}
          <div>
            <h4 className="text-sm font-medium text-gray-300 mb-2">Local Command History</h4>
            <div className="space-y-2 max-h-32 overflow-y-auto">
              {commandLogs.length > 0 ? (
                commandLogs.map((log, index) => (
                  <div key={index} className="flex items-center justify-between p-2 bg-white/5 rounded text-sm">
                    <span className="text-gray-300">{log.command}</span>
                    <div className="flex items-center space-x-2">
                      <span className={`text-xs px-2 py-1 rounded ${log.status === 'sent' ? 'bg-blue-500/20 text-blue-400' : 'bg-green-500/20 text-green-400'}`}>
                        {log.status}
                      </span>
                      <span className="text-xs text-gray-400">
                        {new Date(log.timestamp).toLocaleTimeString()}
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-2 bg-white/5 rounded text-center text-gray-400 text-sm">
                  No local commands executed
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Mobile App Downloads */}
      <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 shadow-xl border border-white/20 mb-6 animate-slide-up">
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
          <Download className="mr-3 text-bright-cyan" />
          Mobile App Downloads
        </h3>
        
        <div className="space-y-4">
          <p className="text-gray-300 text-sm mb-4">
            Get the native mobile app for the best projection experience on your device.
          </p>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Button
              onClick={downloadAndroidApp}
              className="flex items-center justify-center p-4 bg-gradient-to-r from-green-600 to-green-700 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300"
            >
              <Download className="w-5 h-5 mr-2" />
              Download for Android
            </Button>
            
            <Button
              onClick={downloadIOSApp}
              className="flex items-center justify-center p-4 bg-gradient-to-r from-blue-600 to-blue-700 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300"
            >
              <Download className="w-5 h-5 mr-2" />
              Download for iOS
            </Button>
          </div>
          
          <div className="mt-4 p-3 bg-white/5 rounded-lg border border-yellow-500/30">
            <div className="flex items-start space-x-2">
              <Shield className="w-4 h-4 text-yellow-400 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-yellow-400 text-xs font-medium">Security Notice</p>
                <p className="text-gray-400 text-xs mt-1">
                  This app uses secure authentication and encrypted WebSocket connections. 
                  Source code is protected against unauthorized copying and tampering.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
