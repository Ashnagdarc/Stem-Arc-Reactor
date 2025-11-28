"use client";
import { useState, useEffect } from "react";
import { X, Settings } from "lucide-react";

interface SettingsDrawerProps {
  wakeWord: string;
  onWakeWordChange: (word: string) => void;
}

export default function SettingsDrawer({ wakeWord, onWakeWordChange }: SettingsDrawerProps) {
  const [open, setOpen] = useState(false);
  const [tempWord, setTempWord] = useState(wakeWord);

  useEffect(() => setTempWord(wakeWord), [wakeWord]);

  const apply = () => {
    const cleaned = tempWord.trim().toLowerCase();
    if (cleaned) onWakeWordChange(cleaned);
    setOpen(false);
  };

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="fixed top-4 right-20 z-30 rounded-md bg-white/10 hover:bg-white/20 text-white px-3 py-1 text-xs backdrop-blur border border-white/20"
        aria-label="Open settings"
      >
        <Settings className="w-4 h-4 inline-block mr-1" /> Settings
      </button>
      {open && (
        <div className="fixed inset-0 z-40 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <div className="relative w-80 rounded-xl bg-gradient-to-br from-gray-900 to-black border border-white/15 p-5 space-y-4 shadow-xl shadow-cyan-500/20">
            <div className="flex items-center justify-between">
              <h3 className="text-white font-light tracking-wide">Assistant Settings</h3>
              <button onClick={() => setOpen(false)} aria-label="Close" className="text-white/60 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2">
              <label className="text-xs uppercase tracking-wider text-white/50 font-mono">Wake Word</label>
              <input
                value={tempWord}
                onChange={(e) => setTempWord(e.target.value)}
                placeholder="e.g. stem"
                className="w-full bg-white/5 border border-white/10 rounded-md px-3 py-2 text-sm text-white placeholder-white/30 focus:outline-none focus:border-cyan-500/50"
              />
              <p className="text-[10px] text-white/40">Say the chosen word clearly to activate the assistant. Debounced 2s.</p>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setOpen(false)}
                className="px-3 py-1 text-xs rounded bg-white/10 text-white hover:bg-white/20"
              >Cancel</button>
              <button
                onClick={apply}
                className="px-3 py-1 text-xs rounded bg-cyan-600 text-white hover:bg-cyan-500"
              >Save</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}