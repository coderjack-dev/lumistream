import { Button } from "@/components/ui/button";
import { RotateCcw, BookOpen } from "lucide-react";

interface EndScreenProps {
  onNavigate: (screen: 'splash' | 'auth' | 'dashboard' | 'video-player' | 'overlay-settings' | 'tutorial' | 'end') => void;
}

export default function EndScreen({ onNavigate }: EndScreenProps) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-8">
      <div className="text-center max-w-md mx-auto animate-fade-in">
        <div className="w-20 h-20 mx-auto mb-8 bg-white rounded-2xl shadow-2xl flex items-center justify-center">
          <div className="relative">
            <div className="w-10 h-8 bg-gradient-to-r from-deep-purple to-electric-blue rounded-md"></div>
            <div className="absolute -top-1 -right-1 w-4 h-4 bg-lime-green rounded-full"></div>
          </div>
        </div>
        
        <h2 className="text-3xl font-bold text-white mb-4">Thank You</h2>
        <p className="text-gray-300 mb-8 leading-relaxed">
          Thank you for using ProjectorPro. We hope you enjoyed the professional video projection experience.
        </p>
        
        <div className="space-y-4">
          <Button
            onClick={() => onNavigate('dashboard')}
            className="w-full py-3 bg-gradient-to-r from-deep-purple to-electric-blue text-white font-semibold rounded-xl shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300"
          >
            <RotateCcw className="w-4 h-4 mr-2" />
            Start New Session
          </Button>
          
          <Button
            onClick={() => onNavigate('tutorial')}
            className="w-full py-3 bg-gradient-to-r from-lime-green to-bright-cyan text-white font-semibold rounded-xl shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300"
          >
            <BookOpen className="w-4 h-4 mr-2" />
            View Tutorial
          </Button>
        </div>
      </div>
      
      {/* Developer Footer - Only appears on end screen */}
      <footer className="mt-16 text-center">
        <p className="text-gray-400 text-sm">
          © 2025 Copyright. Developed by M.Abdullah
        </p>
      </footer>
    </div>
  );
}
