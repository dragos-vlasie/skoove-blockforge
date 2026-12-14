"use client";

import { useEffect, useRef } from "react";

export function usePianoTone() {
  const context = useRef<AudioContext | null>(null);
  useEffect(() => () => {
    const audio = context.current;
    context.current = null;
    if (audio) void audio.close().catch(() => undefined);
  }, []);
  return (midi: number) => {
    try {
      const audio = context.current ??= new AudioContext();
      if (audio.state === "suspended") void audio.resume().catch(() => undefined);
      const oscillator = audio.createOscillator();
      const gain = audio.createGain();
      const time = audio.currentTime;
      oscillator.type = "triangle";
      oscillator.frequency.value = 440 * 2 ** ((midi - 69) / 12);
      gain.gain.setValueAtTime(0.09, time);
      gain.gain.exponentialRampToValueAtTime(0.0003, time + 0.6);
      oscillator.connect(gain).connect(audio.destination);
      oscillator.start(time);
      oscillator.stop(time + 0.6);
    } catch { /* The controls still work on devices without Web Audio. */ }
  };
}
