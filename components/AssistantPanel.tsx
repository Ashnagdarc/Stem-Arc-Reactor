"use client";
import { useState, useRef, useEffect } from "react";
import { X, Send } from "lucide-react";
import VoiceControl from "./VoiceControl";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

interface AssistantPanelProps {
  isOpen: boolean;
  onClose: () => void;
  onStatusChange?: (status: string) => void;
  onListeningChange?: (isListening: boolean) => void;
  onSpeakingChange?: (isSpeaking: boolean) => void;
  onThinkingChange?: (isThinking: boolean) => void;
  onAudioLevelChange?: (level: number) => void;
  onSpeakingProgressChange?: (progress: number) => void; // 0..1 progress of current spoken utterance
  forceListen?: boolean; // external signal (wake word) to start listening
  onVoiceSent?: () => void;
}

export default function AssistantPanel({ 
  isOpen, 
  onClose, 
  onStatusChange, 
  onListeningChange,
  onSpeakingChange,
  onThinkingChange,
  onAudioLevelChange,
  onSpeakingProgressChange,
  forceListen = false,
  onVoiceSent
}: AssistantPanelProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      role: "assistant",
      content: "Hello, I'm your personal assistant. How can I help you today?",
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speakingProgress, setSpeakingProgress] = useState(0); // local for internal UI if needed later
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const speechSynthRef = useRef<SpeechSynthesisUtterance | null>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (isOpen) {
      inputRef.current?.focus();
    }
  }, [isOpen]);

  const speak = (text: string) => {
    if ('speechSynthesis' in window) {
      // Cancel any ongoing speech
      window.speechSynthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.1;
      utterance.pitch = 1.0;
      utterance.volume = 1.0;
      const totalChars = text.length || 1;
      setSpeakingProgress(0);
      onSpeakingProgressChange?.(0);

      utterance.onstart = () => {
        setIsSpeaking(true);
        onSpeakingChange?.(true);
        onStatusChange?.("Speaking...");
      };

      utterance.onend = () => {
        setIsSpeaking(false);
        onSpeakingChange?.(false);
        onStatusChange?.("Standby");
        setSpeakingProgress(1);
        onSpeakingProgressChange?.(1);
      };

      utterance.onerror = () => {
        setIsSpeaking(false);
        onSpeakingChange?.(false);
        onStatusChange?.("Standby");
        setSpeakingProgress(0);
        onSpeakingProgressChange?.(0);
      };

      // Boundary events give charIndex for progress approximation
      utterance.onboundary = (event: SpeechSynthesisEvent) => {
        if (event.charIndex != null) {
          const progress = Math.min(Math.max(event.charIndex / totalChars, 0), 1);
          setSpeakingProgress(progress);
          onSpeakingProgressChange?.(progress);
        }
      };

      speechSynthRef.current = utterance;
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleSend = async () => {
    if (!input.trim() || isProcessing) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: input.trim(),
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsProcessing(true);
    onThinkingChange?.(true);
    onStatusChange?.("Thinking...");

    // Simulate AI response (replace with actual API call)
    setTimeout(() => {
      const responseText = `I understand you said: "${userMessage.content}". This is a demo response. Connect this to your AI backend for real functionality.`;
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: responseText,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, assistantMessage]);
      setIsProcessing(false);
      onThinkingChange?.(false);
      
      // Speak the response
      speak(responseText);
    }, 1500);
  };

  const handleVoiceTranscript = (transcript: string) => {
    setInput(transcript);
    // Auto-send after voice input
    setTimeout(() => {
      if (transcript.trim()) {
        handleSend();
        if (onVoiceSent) onVoiceSent();
      }
    }, 500);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed right-4 top-4 bottom-4 w-96 z-30 flex flex-col">
      <div className="backdrop-blur-xl bg-black/60 border border-cyan-500/30 rounded-xl shadow-2xl shadow-cyan-500/20 h-full flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
            <h2 className="text-white font-light text-lg tracking-wide">J.A.R.V.I.S</h2>
          </div>
          <button
            onClick={onClose}
            className="text-white/60 hover:text-white transition"
            aria-label="Close assistant"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin scrollbar-thumb-cyan-500/20 scrollbar-track-transparent">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`
                  max-w-[80%] rounded-lg px-4 py-2
                  ${msg.role === "user"
                    ? "bg-cyan-500/20 border border-cyan-500/30 text-white"
                    : "bg-white/5 border border-white/10 text-white/90"
                  }
                `}
              >
                <p className="text-sm font-light leading-relaxed">{msg.content}</p>
                <span className="text-xs text-white/40 mt-1 block">
                  {msg.timestamp.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}
                </span>
              </div>
            </div>
          ))}
          {isProcessing && (
            <div className="flex justify-start">
              <div className="bg-white/5 border border-white/10 rounded-lg px-4 py-2">
                <div className="flex gap-1">
                  <div className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                  <div className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                  <div className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="p-4 border-t border-white/10">
          <div className="flex items-center gap-2">
            <VoiceControl 
              onTranscript={handleVoiceTranscript} 
              onListeningChange={onListeningChange}
              onAudioLevelChange={onAudioLevelChange}
              externalStart={forceListen}
            />
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && handleSend()}
              placeholder="Type your command..."
              className="flex-1 bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white placeholder-white/40 focus:outline-none focus:border-cyan-500/50 transition"
              disabled={isProcessing || isSpeaking}
            />
            <button
              onClick={handleSend}
              disabled={!input.trim() || isProcessing || isSpeaking}
              className="w-10 h-10 rounded-lg bg-cyan-500/20 border border-cyan-500/30 flex items-center justify-center hover:bg-cyan-500/30 transition disabled:opacity-40 disabled:cursor-not-allowed"
              aria-label="Send message"
            >
              <Send className="w-5 h-5 text-cyan-400" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
