"use client";
import ParticleSphere from "@/components/ParticleSphere";
import HUDOverlay from "@/components/HUDOverlay";
import AssistantPanel from "@/components/AssistantPanel";
import WakeWordListener from "@/components/WakeWordListener";
import SettingsDrawer from "@/components/SettingsDrawer";
import { useState, useEffect, useMemo } from "react";
import { MessageSquare, Mic, Loader2, Volume2 } from "lucide-react";

export default function Home() {
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const [status, setStatus] = useState("Standby");
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [audioLevel, setAudioLevel] = useState(0);
  const [wakeTriggered, setWakeTriggered] = useState(false);
  const [wakeFlashTs, setWakeFlashTs] = useState<number>(0);
  const [wakeWord, setWakeWord] = useState<string>("stem");

  // Handle wake activation
  const handleWake = () => {
    setWakeFlashTs(Date.now());
    if (!isPanelOpen) setIsPanelOpen(true);
    setStatus("Wake: STEM detected");
    setWakeTriggered(true);
    // After a short delay, clear status back to previous
    setTimeout(() => {
      setStatus("Listening");
    }, 1200);
  };

  // Reset forceListen after activation
  useEffect(() => {
    if (wakeTriggered) {
      const timer = setTimeout(() => setWakeTriggered(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [wakeTriggered]);

  // Keyboard shortcut: Cmd/Ctrl + K to toggle assistant
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setIsPanelOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <main className="flex min-h-screen flex-col items-center justify-between">
      <ParticleSphere 
        isListening={isListening} 
        isSpeaking={isSpeaking}
        isThinking={isThinking}
        audioLevel={audioLevel}
      />
      <HUDOverlay status={status} isListening={isListening} wakeActive wakeFlashTs={wakeFlashTs} wakeWord={wakeWord} />
      <SettingsDrawer wakeWord={wakeWord} onWakeWordChange={setWakeWord} />
      <AssistantPanel
        isOpen={isPanelOpen}
        onClose={() => setIsPanelOpen(false)}
        onStatusChange={setStatus}
        onListeningChange={setIsListening}
        onSpeakingChange={setIsSpeaking}
        onThinkingChange={setIsThinking}
        onAudioLevelChange={setAudioLevel}
        forceListen={wakeTriggered}
        onVoiceSent={() => setWakeTriggered(false)}
      />
      <WakeWordListener wakeWord={wakeWord} onWake={handleWake} onRequestMic={() => setWakeTriggered(true)} active />
      
      {/* Floating Assistant Button */}
      {!isPanelOpen && (
        <AssistantTriggerButton
          onOpen={() => setIsPanelOpen(true)}
          isListening={isListening}
          isThinking={isThinking}
          isSpeaking={isSpeaking}
          wakeFlashTs={wakeFlashTs}
          audioLevel={audioLevel}
        />
      )}
    </main>
  );
}

interface AssistantTriggerButtonProps {
  onOpen: () => void;
  isListening: boolean;
  isThinking: boolean;
  isSpeaking: boolean;
  wakeFlashTs: number;
  audioLevel: number;
}

function AssistantTriggerButton({ onOpen, isListening, isThinking, isSpeaking, wakeFlashTs, audioLevel }: AssistantTriggerButtonProps) {
  // Choose icon component
  const Icon = useMemo(() => {
    if (isSpeaking) return Volume2;
    if (isThinking) return Loader2;
    if (isListening) return Mic;
    return MessageSquare;
  }, [isListening, isThinking, isSpeaking]);

  const speakingPulse = isSpeaking ? 'animate-[pulse_1.2s_ease-in-out_infinite]' : '';
  const thinkingSpin = isThinking ? 'animate-spin' : '';
  const listeningGlow = isListening ? 'shadow-[0_0_0_4px_rgba(0,255,255,0.15)]' : '';
  const wakeBounce = Date.now() - wakeFlashTs < 900 ? 'animate-[bounce_0.6s_ease]' : '';

  // Map audio level to subtle scale (only while listening)
  const scale = isListening ? 1 + Math.min(audioLevel, 0.4) * 0.1 : 1;

  return (
    <button
      onClick={onOpen}
      aria-label="Open assistant"
      className={`
        fixed bottom-8 right-8 z-20
        w-14 h-14 rounded-2xl
        bg-black/75 backdrop-blur-md
        border border-white/15
        flex items-center justify-center
        shadow-lg hover:shadow-xl
        transition-all duration-300
        active:scale-95
        focus:outline-none focus:ring-2 focus:ring-white/40
        ${listeningGlow} ${wakeBounce}
      `}
      style={{ transform: `scale(${scale})` }}
    >
      <div className="relative flex items-center justify-center">
        {isListening && (
          <span className="absolute inset-0 rounded-2xl bg-cyan-500/10 animate-ping" />
        )}
        {isSpeaking && (
          <span className="absolute inset-0 rounded-2xl border border-cyan-400/40 animate-pulse" />
        )}
        <Icon className={`w-6 h-6 text-white/80 ${speakingPulse} ${thinkingSpin}`} />
      </div>
    </button>
  );
}
