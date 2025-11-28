"use client";
import { useState, useEffect } from "react";
import { Activity, Cpu, Wifi } from "lucide-react";

interface HUDOverlayProps {
  status?: string;
  isListening?: boolean;
  wakeActive?: boolean;
  wakeFlashTs?: number; // timestamp of last wake trigger
  wakeWord?: string;
}

export default function HUDOverlay({ status = "Standby", isListening, wakeActive = false, wakeFlashTs = 0, wakeWord = "STEM" }: HUDOverlayProps) {
  const [time, setTime] = useState("");

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTime(now.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit" }));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="fixed top-4 left-4 z-20 space-y-3 pointer-events-none">
      {/* Status Card */}
      <div className="backdrop-blur-md bg-black/40 border border-cyan-500/30 rounded-lg px-4 py-2 min-w-[220px]">
        <div className="flex items-center gap-2 mb-1">
          <div className={`w-2 h-2 rounded-full ${isListening ? "bg-cyan-400 animate-pulse" : "bg-green-400"}`} />
          <span className="text-cyan-400 text-xs font-mono uppercase tracking-wider">
            {isListening ? "Listening" : "Ready"}
          </span>
          {wakeActive && (
            <div className="ml-auto flex items-center gap-1">
              <div className={`w-2 h-2 rounded-full ${Date.now() - wakeFlashTs < 1000 ? 'bg-pink-500 animate-ping' : 'bg-cyan-500/40'}`} />
              <span className="text-[10px] font-mono text-pink-300">{wakeWord.toUpperCase()}</span>
            </div>
          )}
        </div>
        <p className="text-white/90 text-sm font-light">{status}</p>
      </div>

      {/* System Info */}
      <div className="backdrop-blur-md bg-black/40 border border-white/10 rounded-lg px-4 py-2 space-y-1">
        <div className="flex items-center gap-2 text-white/60 text-xs">
          <Activity className="w-3 h-3" />
          <span className="font-mono">{time}</span>
        </div>
        <div className="flex items-center gap-2 text-white/60 text-xs">
          <Cpu className="w-3 h-3" />
          <span className="font-mono">System Online</span>
        </div>
        <div className="flex items-center gap-2 text-white/60 text-xs">
          <Wifi className="w-3 h-3" />
          <span className="font-mono">Connected</span>
        </div>
      </div>
    </div>
  );
}
