
"use client";
import { useEffect, useRef, useState } from "react";

interface WakeWordListenerProps {
  wakeWord?: string; // default STEM
  onWake: () => void;
  onRequestMic?: () => void;
  active?: boolean;
  restartIntervalMs?: number; // safety restart
}

// Minimal wake-word approximation using Web Speech API.
// NOTE: Browser speech recognition is not optimized for hotword detection;
// this loops short recognition sessions and scans transcripts for the wake word.
export default function WakeWordListener({ wakeWord = "stay", onWake, onRequestMic, active = true, restartIntervalMs = 8000 }: WakeWordListenerProps) {
    const [awaitingUserInput, setAwaitingUserInput] = useState(false);
    const silenceTimeoutRef = useRef<NodeJS.Timeout | null>(null);
    const userSpeechRef = useRef("");

    // Start listening for user input, with silence timeout
    const startUserInputListening = () => {
      if (!supported || !recognitionRef.current) return;
      try {
        recognitionRef.current.onresult = (e: any) => {
          const result = e.results[e.resultIndex][0].transcript.trim();
          userSpeechRef.current = result;
          setLastHeard(result);
          // Reset silence timer on speech
          if (silenceTimeoutRef.current) clearTimeout(silenceTimeoutRef.current);
          // Auto-submit when user stops talking (onend will fire)
        };
        recognitionRef.current.onend = () => {
          // If user spoke, auto-submit
          if (userSpeechRef.current) {
            // You can handle the submission here (e.g., call a prop or set state)
            // For demo, just log and reset
            console.log("Auto-submitted:", userSpeechRef.current);
            userSpeechRef.current = "";
          } else {
            // No speech detected, turn off mic
            setAwaitingUserInput(false);
          }
          runningRef.current = false;
          startingRef.current = false;
        };
        recognitionRef.current.start();
        runningRef.current = true;
        setErrorMsg("");
        // Set silence timeout (5s)
        silenceTimeoutRef.current = setTimeout(() => {
          if (!userSpeechRef.current) {
            if (recognitionRef.current && runningRef.current) {
              try { recognitionRef.current.stop(); } catch {}
            }
            setAwaitingUserInput(false);
          }
        }, 5000);
      } catch (err:any) {
        console.warn("User input mic start error", err);
        setErrorMsg("user-input-mic-failed");
      }
    };
  const recognitionRef = useRef<any>(null);
  const restartTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const [supported, setSupported] = useState(false);
  const [lastHeard, setLastHeard] = useState<string>("");
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [manualEnabled, setManualEnabled] = useState(false); // require user gesture sometimes
  const wakeRef = useRef(wakeWord.toLowerCase());
  const lastTriggerRef = useRef<number>(0);
  const runningRef = useRef(false);
  const startingRef = useRef(false); // guard re-entrant start calls

  // Initialize recognition
  useEffect(() => {
    if (typeof window === "undefined") return;
    const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
    if (!SpeechRecognition) return;
    setSupported(true);
    recognitionRef.current = new SpeechRecognition();
    recognitionRef.current.continuous = true; // keep stream open for better detection
    recognitionRef.current.interimResults = false; // simpler final phrases
    recognitionRef.current.lang = "en-US";

      recognitionRef.current.onresult = (e: any) => {
      const result = e.results[e.resultIndex][0].transcript.trim().toLowerCase();
      setLastHeard(result);
      console.debug("WakeWordListener transcript:", result);
      if (result.includes(wakeRef.current)) {
        const now = Date.now();
        if (now - lastTriggerRef.current > 2000) { // debounce 2s
          lastTriggerRef.current = now;
          console.debug("WakeWordListener wake word detected:", wakeRef.current);
          // Speech synthesis: say welcome message
          if (typeof window !== "undefined" && window.speechSynthesis) {
            const utter = new window.SpeechSynthesisUtterance("Hello Sir, how may I help you?");
            utter.lang = "en-US";
            window.speechSynthesis.speak(utter);
          }
          // Activate assistant panel/UI
          onWake();
          // Request mic activation in chat after greeting
          if (onRequestMic) onRequestMic();
          // Start listening for user input after welcome message
          setAwaitingUserInput(true);
          startUserInputListening();
        }
      }
    };

    recognitionRef.current.onerror = (evt: any) => {
      setErrorMsg(evt?.error || "unknown error");
      console.warn("WakeWordListener error", evt);
      runningRef.current = false;
      startingRef.current = false;
      scheduleRestart(1500);
    };
    recognitionRef.current.onend = () => {
      // Auto restart while active
      runningRef.current = false;
      startingRef.current = false;
      scheduleRestart(400);
    };

    return () => {
      if (restartTimeoutRef.current) clearTimeout(restartTimeoutRef.current);
      if (recognitionRef.current && runningRef.current) {
        try { recognitionRef.current.stop(); } catch {}
      }
    };
  }, [onWake]);

  const start = () => {
    if (!supported || !recognitionRef.current) return;
    if (runningRef.current || startingRef.current) {
      return; // already active or in the process of starting
    }
    startingRef.current = true;
    try {
      recognitionRef.current.start();
      runningRef.current = true;
      setErrorMsg("");
    } catch (err:any) {
      console.warn("WakeWordListener start error", err);
      setErrorMsg("start-failed");
      startingRef.current = false;
    }
  };

  const scheduleRestart = (delay: number) => {
    if (!active || !manualEnabled) return;
    if (restartTimeoutRef.current) clearTimeout(restartTimeoutRef.current);
    restartTimeoutRef.current = setTimeout(() => {
      if (!active || runningRef.current) return;
      start();
    }, delay);
  };

  // React to active changes & wakeWord updates
  useEffect(() => {
    if (active && manualEnabled) {
      start();
    } else {
      if (restartTimeoutRef.current) clearTimeout(restartTimeoutRef.current);
      if (recognitionRef.current && runningRef.current) {
        try { recognitionRef.current.stop(); } catch {}
      }
      runningRef.current = false;
      startingRef.current = false;
    }
  }, [active, manualEnabled]);

  useEffect(() => {
    wakeRef.current = wakeWord.toLowerCase();
  }, [wakeWord]);

  if (!supported) return null;

  return (
    <div className="fixed left-4 bottom-4 z-30 text-xs font-mono text-white/40 select-none">
      <div className="flex items-center gap-2">
        <span className={`w-2 h-2 rounded-full ${active && manualEnabled ? 'bg-cyan-400 animate-pulse' : 'bg-gray-600'}`}></span>
        Wake: {wakeWord.toUpperCase()}
        {awaitingUserInput && (
          <span className="ml-2 px-2 py-0.5 rounded bg-green-600/60 text-white text-[10px]">Mic Active</span>
        )}
        {!manualEnabled && (
          <button
            onClick={() => setManualEnabled(true)}
            className="ml-2 px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 text-white/70 text-[10px] border border-white/20"
          >Enable</button>
        )}
        {manualEnabled && (
          <button
            onClick={() => setManualEnabled(false)}
            className="ml-2 px-2 py-0.5 rounded bg-red-600/60 hover:bg-red-600 text-white text-[10px]"
          >Stop</button>
        )}
      </div>
      {lastHeard && (
        <div className="mt-1 max-w-[180px] truncate opacity-60">
          {lastHeard}
        </div>
      )}
      {errorMsg && (
        <div className="mt-1 text-[10px] text-red-400">err: {errorMsg}</div>
      )}
    </div>
  );
}


