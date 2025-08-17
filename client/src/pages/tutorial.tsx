import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

interface TutorialProps {
  onNavigate: (screen: 'splash' | 'auth' | 'dashboard' | 'video-player' | 'overlay-settings' | 'tutorial' | 'end') => void;
}

const tutorialSteps = [
  {
    number: "1",
    title: "Setup WebSocket Connection",
    description: "Configure your WebSocket server URL in the connection panel. This allows remote control of your projector through network commands.",
    gradient: "from-deep-purple to-electric-blue"
  },
  {
    number: "2", 
    title: "Load Your Video",
    description: "Upload local video files or provide network URLs. ProjectorPro supports HD and 4K video playback for crystal-clear projection.",
    gradient: "from-electric-blue to-bright-cyan"
  },
  {
    number: "3",
    title: "Configure Light Overlay",
    description: "Customize the light overlay area by adjusting position, width, and height. This feature is perfect for highlighting specific video regions during presentations.",
    gradient: "from-bright-cyan to-lime-green"
  },
  {
    number: "4",
    title: "Remote Control Commands",
    description: "Control playback remotely using WebSocket commands: \"play\", \"pause\", \"stop\", \"light_on\", and \"light_off\". Perfect for synchronized presentations.",
    gradient: "from-lime-green to-deep-purple"
  }
];

export default function Tutorial({ onNavigate }: TutorialProps) {
  return (
    <div className="min-h-screen px-4 py-8">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8 animate-slide-up">
          <h2 className="text-3xl font-bold text-white mb-4">How to Use ProjectorPro</h2>
          <p className="text-gray-300">Master the art of professional video projection</p>
        </div>
        
        <div className="space-y-6">
          {tutorialSteps.map((step, index) => (
            <div key={index} className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 shadow-xl border border-white/20 animate-slide-up">
              <div className="flex items-start space-x-4">
                <div className={`w-12 h-12 bg-gradient-to-r ${step.gradient} rounded-full flex items-center justify-center flex-shrink-0`}>
                  <span className="text-white font-bold">{step.number}</span>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-white mb-2">{step.title}</h3>
                  <p className="text-gray-300 leading-relaxed">{step.description}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
        
        <div className="mt-8 text-center">
          <Button
            onClick={() => onNavigate('dashboard')}
            className="px-8 py-3 bg-gradient-to-r from-deep-purple to-electric-blue text-white font-semibold rounded-xl shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Button>
        </div>
      </div>
    </div>
  );
}
