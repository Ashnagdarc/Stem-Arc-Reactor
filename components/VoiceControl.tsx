"use client";
import { useState, useEffect, useRef } from "react";
import { Mic, MicOff } from "lucide-react";

interface VoiceControlProps {
  onTranscript: (text: string) => void;
  onListeningChange?: (isListening: boolean) => void;
  onAudioLevelChange?: (level: number) => void;
  externalStart?: boolean; // when true, auto start listening
}

export default function VoiceControl({ onTranscript, onListeningChange, onAudioLevelChange, externalStart = false }: VoiceControlProps) {
  const [isListening, setIsListening] = useState(false);
  const [isSupported, setIsSupported] = useState(false);
  const [audioLevel, setAudioLevel] = useState(0);
  const recognitionRef = useRef<any>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined" && ("webkitSpeechRecognition" in window || "SpeechRecognition" in window)) {
      setIsSupported(true);
      const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.lang = "en-US";

      recognitionRef.current.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        onTranscript(transcript);
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
        onListeningChange?.(false);
        stopAudioMonitoring();
      };

      recognitionRef.current.onerror = () => {
        setIsListening(false);
        onListeningChange?.(false);
        stopAudioMonitoring();
      };
    }

    return () => {
      stopAudioMonitoring();
    };
  }, [onTranscript, onListeningChange]);

  const startAudioMonitoring = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      micStreamRef.current = stream;

      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      audioContextRef.current = audioContext;

      const analyser = audioContext.createAnalyser();
      analyser.fftSize = 256;
      analyserRef.current = analyser;

      const source = audioContext.createMediaStreamSource(stream);
      source.connect(analyser);

      const dataArray = new Uint8Array(analyser.frequencyBinCount);

      let smoothed = 0;
      const updateLevel = () => {
        if (analyserRef.current) {
          analyserRef.current.getByteFrequencyData(dataArray);
          const average = dataArray.reduce((a, b) => a + b, 0) / dataArray.length;
          const instant = Math.min(average / 128, 1);
          // Low-pass smoothing for stability
          smoothed = smoothed * 0.85 + instant * 0.15;
          setAudioLevel(smoothed);
          onAudioLevelChange?.(smoothed);
          animationFrameRef.current = requestAnimationFrame(updateLevel);
        }
      };

      updateLevel();
    } catch (error) {
      console.error("Error accessing microphone:", error);
    }
  };

  const stopAudioMonitoring = () => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }

    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach(track => track.stop());
      micStreamRef.current = null;
    }

    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }

    analyserRef.current = null;
    setAudioLevel(0);
    onAudioLevelChange?.(0);
  };

  const toggleListening = () => {
    if (!isSupported || !recognitionRef.current) return;

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
      onListeningChange?.(false);
      stopAudioMonitoring();
    } else {
      recognitionRef.current.start();
      setIsListening(true);
      onListeningChange?.(true);
      startAudioMonitoring();
    }
  };

  // Auto start on externalStart toggles
  useEffect(() => {
    if (externalStart && !isListening && recognitionRef.current) {
      toggleListening();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalStart]);

  if (!isSupported) {
    return null;
  }

  return (
    <button
      onClick={toggleListening}
      className={`
        relative group
        w-14 h-14 rounded-full 
        flex items-center justify-center
        backdrop-blur-md border border-white/20
        transition-all duration-300
        ${
          isListening
            ? "bg-cyan-500/30 shadow-lg shadow-cyan-500/50 scale-110"
            : "bg-white/10 hover:bg-white/20"
        }
      `}
      aria-label={isListening ? "Stop listening" : "Start voice input"}
    >
      {isListening ? (
        <>
          <Mic className="w-6 h-6 text-cyan-300 animate-pulse" />
          <span className="absolute inset-0 rounded-full border-2 border-cyan-400/50 animate-ping" />
          {/* Audio level visualization */}
          <div 
            className="absolute bottom-1 left-1/2 -translate-x-1/2 h-1 bg-cyan-400 rounded-full transition-all duration-75"
            style={{ width: `${audioLevel * 50}px` }}
          />
        </>
      ) : (
        <MicOff className="w-6 h-6 text-white/70 group-hover:text-white" />
      )}
    </button>
  );
}
