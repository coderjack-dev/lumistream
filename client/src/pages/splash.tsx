import { useEffect } from "react";

interface SplashProps {
  onComplete: () => void;
}

export default function Splash({ onComplete }: SplashProps) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onComplete();
    }, 3000);

    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-gradient-to-br from-deep-purple via-electric-blue to-bright-cyan animate-fade-in">
      <div className="text-center animate-bounce-gentle">
        {/* Custom app logo with geometric design */}
        <div className="w-24 h-24 mx-auto mb-6 bg-white rounded-2xl shadow-2xl flex items-center justify-center">
          <div className="relative">
            <div className="w-12 h-8 bg-gradient-to-r from-deep-purple to-electric-blue rounded-md"></div>
            <div className="absolute -top-1 -right-1 w-4 h-4 bg-lime-green rounded-full animate-pulse"></div>
          </div>
        </div>
        <h1 className="text-4xl font-bold mb-2 text-white">ProjectorPro</h1>
        <p className="text-lg text-blue-100 mb-8">Professional Video Projection</p>
        <div className="animate-pulse">
          <div className="w-8 h-8 border-4 border-white border-t-transparent rounded-full animate-spin mx-auto"></div>
        </div>
      </div>
    </div>
  );
}
