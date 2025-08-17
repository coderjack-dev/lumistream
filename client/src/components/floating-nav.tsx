import { Home, HelpCircle, Power } from "lucide-react";

interface FloatingNavProps {
  onNavigate: (screen: 'splash' | 'auth' | 'dashboard' | 'video-player' | 'overlay-settings' | 'tutorial' | 'end') => void;
  visible: boolean;
}

export function FloatingNav({ onNavigate, visible }: FloatingNavProps) {
  if (!visible) return null;

  return (
    <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 z-30">
      <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-2 shadow-xl border border-white/20 flex space-x-2">
        <button
          onClick={() => onNavigate('dashboard')}
          className="w-12 h-12 bg-deep-purple/20 hover:bg-deep-purple/30 rounded-xl flex items-center justify-center transition-colors"
        >
          <Home className="w-5 h-5 text-deep-purple" />
        </button>
        <button
          onClick={() => onNavigate('tutorial')}
          className="w-12 h-12 bg-bright-cyan/20 hover:bg-bright-cyan/30 rounded-xl flex items-center justify-center transition-colors"
        >
          <HelpCircle className="w-5 h-5 text-bright-cyan" />
        </button>
        <button
          onClick={() => onNavigate('end')}
          className="w-12 h-12 bg-red-500/20 hover:bg-red-500/30 rounded-xl flex items-center justify-center transition-colors"
        >
          <Power className="w-5 h-5 text-red-400" />
        </button>
      </div>
    </div>
  );
}
