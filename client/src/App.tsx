import { useState } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./lib/queryClient";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/hooks/use-auth";

import Splash from "@/pages/splash";
import Auth from "@/pages/auth";
import Dashboard from "@/pages/dashboard";
import VideoPlayer from "@/pages/video-player";
import OverlaySettings from "@/pages/overlay-settings";
import Tutorial from "@/pages/tutorial";
import EndScreen from "@/pages/end-screen";
import { FloatingNav } from "@/components/floating-nav";

type Screen = 'splash' | 'auth' | 'dashboard' | 'video-player' | 'overlay-settings' | 'tutorial' | 'end';

interface NavigationData {
  videoSource?: string;
}

function AppContent() {
  const { user, loading } = useAuth();
  const [currentScreen, setCurrentScreen] = useState<Screen>('splash');
  const [navigationData, setNavigationData] = useState<NavigationData>({});

  const navigate = (screen: Screen, data?: NavigationData) => {
    setCurrentScreen(screen);
    if (data) {
      setNavigationData(data);
    }
  };

  const handleSplashComplete = () => {
    if (user) {
      navigate('dashboard');
    } else {
      navigate('auth');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-white border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  // If user is not authenticated and not on auth/splash screen, redirect to auth
  if (!user && currentScreen !== 'auth' && currentScreen !== 'splash') {
    setCurrentScreen('auth');
  }

  // If user is authenticated and on auth screen, redirect to dashboard
  if (user && currentScreen === 'auth') {
    setCurrentScreen('dashboard');
  }

  const showFloatingNav = user && ['dashboard', 'tutorial'].includes(currentScreen) || false;

  return (
    <>
      {currentScreen === 'splash' && (
        <Splash onComplete={handleSplashComplete} />
      )}
      
      {currentScreen === 'auth' && (
        <Auth />
      )}
      
      {currentScreen === 'dashboard' && user && (
        <Dashboard onNavigate={navigate} />
      )}
      
      {currentScreen === 'video-player' && user && (
        <VideoPlayer 
          onNavigate={navigate} 
          videoSource={navigationData.videoSource} 
        />
      )}
      
      {currentScreen === 'overlay-settings' && user && (
        <OverlaySettings onNavigate={navigate} />
      )}
      
      {currentScreen === 'tutorial' && user && (
        <Tutorial onNavigate={navigate} />
      )}
      
      {currentScreen === 'end' && user && (
        <EndScreen onNavigate={navigate} />
      )}
      
      <FloatingNav 
        visible={showFloatingNav}
        onNavigate={navigate}
      />
    </>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <AppContent />
          <Toaster />
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
